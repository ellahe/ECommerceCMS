using ECommerce.API.Authorization;
using ECommerce.API.Middleware;
using ECommerce.Application;
using ECommerce.Application.Authorization;
using ECommerce.Application.Commands.Roles;
using ECommerce.Application.Common;
using ECommerce.Application.CurrentUser;
using ECommerce.Application.DTOs;
using ECommerce.Application.Queries.Roles;
using ECommerce.Infrastructure;
using ECommerce.Infrastructure.Persistence;
using ECommerce.Infrastructure.Tenancy;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.IdentityModel.Tokens;
using System.Security.Claims;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddApplication();
builder.Services.AddInfrastructure(builder.Configuration);

builder.Services.AddOpenApi();

var jwtSection = builder.Configuration.GetSection("Authentication:Jwt");
var issuer = jwtSection["Issuer"];
var audience = jwtSection["Audience"];
var key = jwtSection["Key"];

if (string.IsNullOrWhiteSpace(key))
{
    throw new InvalidOperationException(
        "JWT signing key is required. Configure 'Authentication:Jwt:Key' via User Secrets or environment variables.");
}
if (string.IsNullOrWhiteSpace(issuer))
{
    throw new InvalidOperationException(
        "JWT issuer is required. Configure 'Authentication:Jwt:Issuer' via User Secrets or environment variables.");
}
if (string.IsNullOrWhiteSpace(audience))
{
    throw new InvalidOperationException(
        "JWT audience is required. Configure 'Authentication:Jwt:Audience' via User Secrets or environment variables.");
}

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidIssuer = issuer,
            ValidAudience = audience,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key)),
        };
    });

builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("RequireTenant", policy =>
    {
        policy.RequireAuthenticatedUser();
        policy.Requirements.Add(new RequireTenantRequirement());
    });
});

builder.Services.AddScoped<IAuthorizationHandler, TenantRequirementHandler>();

// Register the custom policy provider that decorates the default one
builder.Services.AddSingleton<IAuthorizationPolicyProvider>(sp =>
{
    var defaultProvider = new DefaultAuthorizationPolicyProvider(
        sp.GetRequiredService<Microsoft.Extensions.Options.IOptions<AuthorizationOptions>>());
    return new PermissionPolicyProvider(defaultProvider, sp);
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

app.UseAuthentication();
app.UseMiddleware<TenantResolutionMiddleware>();
app.UseAuthorization();

// Diagnostic/test endpoint for verifying authentication and tenant resolution.
// Protected by [Authorize] so unauthenticated requests receive 401.
app.MapGet("/api/test/identity", (ICurrentUser currentUser, ITenantContext tenantContext) =>
{
    if (!currentUser.IsAuthenticated)
    {
        return Results.Unauthorized();
    }

    return Results.Ok(new
    {
        userId = currentUser.UserId,
        email = currentUser.Email,
        permissions = currentUser.Permissions,
        tenantId = tenantContext.TenantId,
        hasTenant = tenantContext.HasTenant
    });
})
.RequireAuthorization();

// Tenant-scoped diagnostic endpoint. Requires an active tenant context.
app.MapGet("/api/test/tenant-scoped", (ICurrentUser currentUser, ITenantContext tenantContext) =>
{
    if (!currentUser.IsAuthenticated)
    {
        return Results.Unauthorized();
    }

    if (!tenantContext.HasTenant)
    {
        return Results.Forbid();
    }

    return Results.Ok(new
    {
        userId = currentUser.UserId,
        tenantId = tenantContext.TenantId
    });
})
.RequireAuthorization("RequireTenant");

// Permission-scoped diagnostic endpoint for testing permission-based authorization.
app.MapGet("/api/test/permission/{permissionCode}", async (HttpContext http, IAuthorizationService authz, ICurrentUser currentUser, ITenantContext tenantContext, string permissionCode) =>
{
    if (!currentUser.IsAuthenticated)
    {
        return Results.Unauthorized();
    }

    if (!tenantContext.HasTenant)
    {
        return Results.Forbid();
    }

    var authResult = await authz.AuthorizeAsync(http.User, permissionCode);
    if (!authResult.Succeeded)
    {
        return Results.Forbid();
    }

    return Results.Ok(new
    {
        userId = currentUser.UserId,
        tenantId = tenantContext.TenantId,
        permissionCode,
        hasPermission = true
    });
})
.RequireAuthorization();

// Role Management Endpoints
var roleGroup = app.MapGroup("/api/roles")
    .RequireAuthorization()
    .WithTags("Roles");

// Create Role
roleGroup.MapPost("/", async (ICommandDispatcher dispatcher, CreateRoleCommand command) =>
{
    var result = await dispatcher.SendAsync<CreateRoleCommand, Guid>(command);
    return result.IsSuccess
        ? Results.Created($"/api/roles/{result.Value}", result.Value)
        : result.Error.ToProblemDetails();
})
.RequireAuthorization("roles.create")
.WithName("CreateRole")
.WithSummary("Create a new role in the current tenant")
.WithDescription("Creates a new role with the specified name, description, and permissions. Requires 'roles.create' permission.");

// Get Role by ID
roleGroup.MapGet("/{roleId:guid}", async (IQueryDispatcher dispatcher, Guid roleId) =>
{
    var query = new GetRoleByIdQuery(roleId);
    var result = await dispatcher.SendAsync<GetRoleByIdQuery, RoleDto>(query);
    return result.IsSuccess
        ? Results.Ok(result.Value)
        : result.Error.ToProblemDetails();
})
.RequireAuthorization("roles.read")
.WithName("GetRoleById")
.WithSummary("Get a role by ID")
.WithDescription("Returns the role with the specified ID. Requires 'roles.read' permission.");

// Get Roles for Current Tenant
roleGroup.MapGet("/", async (IQueryDispatcher dispatcher, int page = 1, int pageSize = 20) =>
{
    var query = new GetRolesQuery(page, pageSize);
    var result = await dispatcher.SendAsync<GetRolesQuery, IReadOnlyList<RoleDto>>(query);
    return result.IsSuccess
        ? Results.Ok(result.Value)
        : result.Error.ToProblemDetails();
})
.RequireAuthorization("roles.read")
.WithName("GetRoles")
.WithSummary("Get all roles for the current tenant")
.WithDescription("Returns a paginated list of roles in the current tenant. Requires 'roles.read' permission.");

// Update Role Details
roleGroup.MapPut("/{roleId:guid}", async (ICommandDispatcher dispatcher, Guid roleId, UpdateRoleCommand command) =>
{
    var updatedCommand = command with { RoleId = roleId };
    var result = await dispatcher.SendAsync<UpdateRoleCommand>(updatedCommand);
    return result.IsSuccess
        ? Results.NoContent()
        : result.Error.ToProblemDetails();
})
.RequireAuthorization("roles.update")
.WithName("UpdateRole")
.WithSummary("Update a role's details")
.WithDescription("Updates the role's name and/or description. Requires 'roles.update' permission.");

// Assign Permission to Role
roleGroup.MapPost("/{roleId:guid}/permissions", async (ICommandDispatcher dispatcher, Guid roleId, AssignPermissionToRoleCommand command) =>
{
    var updatedCommand = command with { RoleId = roleId };
    var result = await dispatcher.SendAsync<AssignPermissionToRoleCommand>(updatedCommand);
    return result.IsSuccess
        ? Results.NoContent()
        : result.Error.ToProblemDetails();
})
.RequireAuthorization("roles.assign-permission")
.WithName("AssignPermissionToRole")
.WithSummary("Assign a permission to a role")
.WithDescription("Assigns the specified permission to the role. Requires 'roles.assign-permission' permission.");

// Remove Permission from Role
roleGroup.MapDelete("/{roleId:guid}/permissions/{permissionCode}", async (ICommandDispatcher dispatcher, Guid roleId, string permissionCode) =>
{
    var command = new RemovePermissionFromRoleCommand(roleId, permissionCode);
    var result = await dispatcher.SendAsync<RemovePermissionFromRoleCommand>(command);
    return result.IsSuccess
        ? Results.NoContent()
        : result.Error.ToProblemDetails();
})
.RequireAuthorization("roles.assign-permission")
.WithName("RemovePermissionFromRole")
.WithSummary("Remove a permission from a role")
.WithDescription("Removes the specified permission from the role. Requires 'roles.assign-permission' permission.");

app.Run();

// Extension methods for ProblemDetails mapping
public static class ResultExtensions
{
    public static IResult ToProblemDetails(this Error error)
    {
        var (statusCode, title) = error.Code switch
        {
            "ValidationError" => (StatusCodes.Status400BadRequest, "Validation Error"),
            "NotFound" => (StatusCodes.Status404NotFound, "Not Found"),
            "Conflict" => (StatusCodes.Status409Conflict, "Conflict"),
            "Unauthorized" => (StatusCodes.Status401Unauthorized, "Unauthorized"),
            "Forbidden" => (StatusCodes.Status403Forbidden, "Forbidden"),
            _ => (StatusCodes.Status500InternalServerError, "Internal Server Error")
        };

        return TypedResults.Problem(
            detail: error.Message,
            statusCode: statusCode,
            title: title,
            type: $"https://httpstatuses.com/{statusCode}");
    }
}
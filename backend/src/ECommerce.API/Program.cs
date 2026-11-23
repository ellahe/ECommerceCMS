using ECommerce.API.Authorization;
using ECommerce.API.Middleware;
using ECommerce.Application;
using ECommerce.Application.Authorization;
using ECommerce.Application.CurrentUser;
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

app.Run();
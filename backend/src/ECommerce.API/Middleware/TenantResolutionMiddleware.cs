using System.Security.Claims;
using ECommerce.Application.CurrentUser;
using ECommerce.Domain.Memberships;
using ECommerce.Domain.Tenants;
using ECommerce.Domain.Users;
using ECommerce.Infrastructure.Persistence;
using ECommerce.Infrastructure.Tenancy;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.API.Middleware;

public sealed class TenantResolutionMiddleware
{
    private const string TenantHeaderName = "X-Tenant-Id";
    private const string TenantClaimType = "tenant";

    private readonly RequestDelegate _next;

    public TenantResolutionMiddleware(RequestDelegate next)
    {
        _next = next;
    }

    public async Task InvokeAsync(
        HttpContext context,
        ICurrentUser currentUser,
        ITenantContext tenantContext,
        ECommerceDbContext dbContext)
    {
        tenantContext.ClearTenant();

        var claimTenantId = ResolveTenantIdFromClaim(context, currentUser);
        var headerTenantId = ResolveTenantIdFromHeader(context);

        Guid? tenantId;
        if (claimTenantId.HasValue && headerTenantId.HasValue && claimTenantId.Value != headerTenantId.Value)
        {
            context.Response.StatusCode = StatusCodes.Status403Forbidden;
            await context.Response.WriteAsJsonAsync(new
            {
                error = "Tenant claim and tenant header specify different tenants."
            });
            return;
        }

        tenantId = claimTenantId ?? headerTenantId;

        if (!tenantId.HasValue)
        {
            await _next(context);
            return;
        }

        var validation = await ValidateTenantAccessAsync(currentUser, dbContext, tenantId.Value);
        if (!validation.IsSuccess)
        {
            context.Response.StatusCode = validation.StatusCode;
            await context.Response.WriteAsJsonAsync(new { error = validation.ErrorMessage });
            return;
        }

        tenantContext.SetTenant(tenantId.Value);
        await _next(context);
    }

    private static Guid? ResolveTenantIdFromClaim(HttpContext context, ICurrentUser currentUser)
    {
        if (!currentUser.IsAuthenticated)
        {
            return null;
        }

        var tenantClaim = context.User.FindFirst(TenantClaimType);
        if (tenantClaim is not null &&
            Guid.TryParse(tenantClaim.Value, out var claimTenantId) &&
            claimTenantId != Guid.Empty)
        {
            return claimTenantId;
        }

        return null;
    }

    private static Guid? ResolveTenantIdFromHeader(HttpContext context)
    {
        if (context.Request.Headers.TryGetValue(TenantHeaderName, out var headerValues) &&
            Guid.TryParse(headerValues.FirstOrDefault(), out var headerTenantId) &&
            headerTenantId != Guid.Empty)
        {
            return headerTenantId;
        }

        return null;
    }

    private static async Task<TenantValidationResult> ValidateTenantAccessAsync(
        ICurrentUser currentUser,
        ECommerceDbContext dbContext,
        Guid requestedTenantId)
    {
        if (!currentUser.IsAuthenticated || !currentUser.UserId.HasValue)
        {
            return TenantValidationResult.Failure("User is not authenticated.", StatusCodes.Status401Unauthorized);
        }

        // Verify tenant exists. IgnoreQueryFilters is required because the global
        // query filter on Tenant filters by TenantId which is not yet set on the context.
        var tenant = await dbContext.Tenants
            .IgnoreQueryFilters()
            .FirstOrDefaultAsync(t => t.Id == requestedTenantId);

        if (tenant is null)
        {
            return TenantValidationResult.Failure("Tenant not found.", StatusCodes.Status404NotFound);
        }

        if (tenant.Status != TenantStatus.Active)
        {
            return TenantValidationResult.Failure("Tenant is not active.", StatusCodes.Status403Forbidden);
        }

        // Verify the authenticated user exists and is active.
        // IgnoreQueryFilters is not required for User because User has no global query filter.
        var user = await dbContext.Users
            .FirstOrDefaultAsync(u => u.Id == currentUser.UserId.Value);

        if (user is null)
        {
            return TenantValidationResult.Failure("User not found.", StatusCodes.Status401Unauthorized);
        }

        if (user.Status != UserStatus.Active)
        {
            return TenantValidationResult.Failure("User is not active.", StatusCodes.Status403Forbidden);
        }

        // Verify the authenticated user has an active membership in this tenant.
        // IgnoreQueryFilters is required because the global query filter on Membership
        // filters by TenantId which is not yet set on the context.
        var membership = await dbContext.Memberships
            .IgnoreQueryFilters()
            .FirstOrDefaultAsync(m =>
                m.UserId == currentUser.UserId.Value &&
                m.TenantId == requestedTenantId);

        if (membership is null)
        {
            return TenantValidationResult.Failure(
                "User does not have a membership in this tenant.",
                StatusCodes.Status403Forbidden);
        }

        if (membership.Status != MembershipStatus.Active)
        {
            return TenantValidationResult.Failure("Membership is not active.", StatusCodes.Status403Forbidden);
        }

        return TenantValidationResult.Success();
    }

    private sealed class TenantValidationResult
    {
        public bool IsSuccess { get; private init; }
        public string? ErrorMessage { get; private init; }
        public int StatusCode { get; private init; }

        private TenantValidationResult()
        {
        }

        public static TenantValidationResult Success()
        {
            return new TenantValidationResult { IsSuccess = true };
        }

        public static TenantValidationResult Failure(string errorMessage, int statusCode)
        {
            return new TenantValidationResult
            {
                IsSuccess = false,
                ErrorMessage = errorMessage,
                StatusCode = statusCode
            };
        }
    }
}

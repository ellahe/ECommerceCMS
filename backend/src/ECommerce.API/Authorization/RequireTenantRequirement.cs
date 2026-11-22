using ECommerce.Infrastructure.Tenancy;
using Microsoft.AspNetCore.Authorization;

namespace ECommerce.API.Authorization;

public sealed class RequireTenantRequirement : IAuthorizationRequirement
{
}

public sealed class TenantRequirementHandler : AuthorizationHandler<RequireTenantRequirement>
{
    private readonly ITenantContext _tenantContext;

    public TenantRequirementHandler(ITenantContext tenantContext)
    {
        _tenantContext = tenantContext;
    }

    protected override Task HandleRequirementAsync(
        AuthorizationHandlerContext context,
        RequireTenantRequirement requirement)
    {
        if (_tenantContext.HasTenant)
        {
            context.Succeed(requirement);
        }
        else
        {
            context.Fail();
        }

        return Task.CompletedTask;
    }
}

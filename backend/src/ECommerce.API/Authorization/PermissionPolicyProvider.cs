using ECommerce.Application.Authorization;
using ECommerce.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.API.Authorization;

public sealed class PermissionPolicyProvider : IAuthorizationPolicyProvider
{
    private readonly IAuthorizationPolicyProvider _fallbackProvider;
    private readonly IServiceProvider _serviceProvider;

    public PermissionPolicyProvider(IAuthorizationPolicyProvider fallbackProvider, IServiceProvider serviceProvider)
    {
        _fallbackProvider = fallbackProvider;
        _serviceProvider = serviceProvider;
    }

    public async Task<AuthorizationPolicy?> GetPolicyAsync(string policyName)
    {
        // First check the fallback provider (which has all statically registered policies)
        var fallbackPolicy = await _fallbackProvider.GetPolicyAsync(policyName);
        if (fallbackPolicy != null)
        {
            return fallbackPolicy;
        }

        // Check if the policy name matches a permission code in the database
        // Use a new scope to access scoped services
        using var scope = _serviceProvider.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<ECommerceDbContext>();

        var permissionExists = await dbContext.Permissions
            .IgnoreQueryFilters()
            .AnyAsync(p => p.Code == policyName);

        if (permissionExists)
        {
            var policy = new AuthorizationPolicyBuilder()
                .RequireAuthenticatedUser()
                .AddRequirements(new PermissionRequirement(policyName))
                .Build();

            return policy;
        }

        // Return a policy that requires a non-existent claim (always fails)
        return new AuthorizationPolicyBuilder()
            .RequireAuthenticatedUser()
            .RequireClaim("permission:deny-all", "true")
            .Build();
    }

    public Task<AuthorizationPolicy?> GetDefaultPolicyAsync() => _fallbackProvider.GetDefaultPolicyAsync();

    public Task<AuthorizationPolicy?> GetFallbackPolicyAsync() => _fallbackProvider.GetFallbackPolicyAsync();
}
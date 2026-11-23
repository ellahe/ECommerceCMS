using ECommerce.API.Authorization;
using ECommerce.API.Middleware;
using ECommerce.Application.Authorization;
using ECommerce.Application.CurrentUser;
using ECommerce.Domain.Memberships;
using ECommerce.Domain.Permissions;
using ECommerce.Domain.Roles;
using ECommerce.Domain.Tenants;
using ECommerce.Domain.Users;
using ECommerce.Infrastructure.Persistence;
using ECommerce.Infrastructure.Tenancy;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using ECommerce.IntegrationTests.Auth;
using Xunit;

namespace ECommerce.IntegrationTests.Auth;

public class PermissionAuthorizationTests
{
    private const string JwtIssuer = "https://localhost:5000";
    private const string JwtAudience = "https://localhost:5000";
    private const string JwtKey = "test-signing-key-that-is-at-least-32-chars-long";

    private async Task<AuthTestFactory> CreateFactoryAsync()
    {
        var factory = new AuthTestFactory();
        await factory.InitializeAsync();
        return factory;
    }

    [Fact]
    public async Task Permission_endpoint_requires_authentication()
    {
        using var factory = await CreateFactoryAsync();
        var client = factory.CreateClient();
        var response = await client.GetAsync("/api/test/permission/products.read");
        Assert.Equal(System.Net.HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task Permission_endpoint_requires_tenant_context()
    {
        using var factory = await CreateFactoryAsync();
        var client = factory.CreateClient();
        client.DefaultRequestHeaders.Add("X-Test-User-Id", factory.UserAId.ToString());

        var response = await client.GetAsync("/api/test/permission/products.read");
        Assert.Equal(System.Net.HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task User_with_permission_can_access_permission_endpoint()
    {
        using var factory = await CreateFactoryAsync();
        var permCode = $"perm_{Guid.NewGuid():N}";
        await SeedPermissionAndRoleAsync(factory, factory.TenantAId, factory.UserAId, permCode);

        // Debug: verify data in database
        await VerifyPermissionDataAsync(factory, factory.TenantAId, factory.UserAId, permCode);

        var client = factory.CreateClient();
        client.DefaultRequestHeaders.Add("X-Test-User-Id", factory.UserAId.ToString());
        client.DefaultRequestHeaders.Add("X-Tenant-Id", factory.TenantAId.ToString());

        var response = await client.GetAsync($"/api/test/permission/{permCode}");
        var body = await response.Content.ReadAsStringAsync();
        if (response.StatusCode != System.Net.HttpStatusCode.OK)
        {
            throw new Exception($"Expected OK, got {response.StatusCode}. Body: {body}");
        }
        Assert.Equal(System.Net.HttpStatusCode.OK, response.StatusCode);
    }

    private async Task VerifyPermissionDataAsync(AuthTestFactory factory, Guid tenantId, Guid userId, string permCode)
    {
        using var scope = factory.Services.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<ECommerceDbContext>();
        var tenantContext = scope.ServiceProvider.GetRequiredService<ITenantContext>();
        tenantContext.SetTenant(tenantId);

        var permission = await dbContext.Permissions
            .IgnoreQueryFilters()
            .FirstOrDefaultAsync(p => p.Code == permCode);

        var role = await dbContext.Roles
            .IgnoreQueryFilters()
            .FirstOrDefaultAsync(r => r.TenantId == tenantId && r.Name == $"Role_{permCode}");

        var membership = await dbContext.Memberships
            .IgnoreQueryFilters()
            .FirstOrDefaultAsync(m => m.UserId == userId && m.TenantId == tenantId);

        var membershipRole = await dbContext.MembershipRoles
            .IgnoreQueryFilters()
            .FirstOrDefaultAsync(mr => mr.MembershipId == membership!.Id && mr.RoleId == role!.Id);

        var rolePermission = await dbContext.RolePermissions
            .IgnoreQueryFilters()
            .FirstOrDefaultAsync(rp => rp.RoleId == role!.Id && rp.PermissionCode == permCode);

        // Execute the same query as PermissionService.HasPermissionAsync manually
        var manualQuery = await dbContext.Memberships
            .Where(m => m.UserId == userId && m.TenantId == tenantId && m.Status == MembershipStatus.Active)
            .Join(
                dbContext.MembershipRoles.Where(mr => mr.TenantId == tenantId),
                m => m.Id,
                mr => mr.MembershipId,
                (m, mr) => mr.RoleId)
            .Join(
                dbContext.Roles.Where(r => r.TenantId == tenantId),
                roleId => roleId,
                r => r.Id,
                (roleId, r) => r)
            .Join(
                dbContext.RolePermissions,
                r => r.Id,
                rp => rp.RoleId,
                (r, rp) => rp.PermissionCode)
            .AnyAsync(p => p == permCode);

        var debugInfo = $"Permission: {permission != null}, Role: {role != null}, Membership: {membership != null}, MembershipRole: {membershipRole != null}, RolePermission: {rolePermission != null}, ManualQuery: {manualQuery}";

        if (!manualQuery)
        {
            throw new Exception($"Permission data verification failed. Debug: {debugInfo}");
        }

        tenantContext.ClearTenant();
    }

    [Fact]
    public async Task User_without_permission_cannot_access_permission_endpoint()
    {
        using var factory = await CreateFactoryAsync();
        var hasPerm = $"has_{Guid.NewGuid():N}";
        var missingPerm = $"missing_{Guid.NewGuid():N}";
        await SeedPermissionAndRoleAsync(factory, factory.TenantAId, factory.UserAId, hasPerm);

        var client = factory.CreateClient();
        client.DefaultRequestHeaders.Add("X-Test-User-Id", factory.UserAId.ToString());
        client.DefaultRequestHeaders.Add("X-Tenant-Id", factory.TenantAId.ToString());

        var response = await client.GetAsync($"/api/test/permission/{missingPerm}");
        Assert.Equal(System.Net.HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task User_cannot_use_permission_from_different_tenant()
    {
        using var factory = await CreateFactoryAsync();
        var permCode = $"perm_{Guid.NewGuid():N}";
        await SeedPermissionAndRoleAsync(factory, factory.TenantAId, factory.UserAId, permCode);

        var client = factory.CreateClient();
        client.DefaultRequestHeaders.Add("X-Test-User-Id", factory.UserAId.ToString());
        client.DefaultRequestHeaders.Add("X-Tenant-Id", factory.TenantBId.ToString());

        var response = await client.GetAsync($"/api/test/permission/{permCode}");
        Assert.Equal(System.Net.HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task Permission_policy_works_with_multiple_permissions_AND_logic()
    {
        using var factory = await CreateFactoryAsync();
        var perm1 = $"perm1_{Guid.NewGuid():N}";
        var perm2 = $"perm2_{Guid.NewGuid():N}";
        await SeedPermissionAndRoleAsync(factory, factory.TenantAId, factory.UserAId, perm1);
        await SeedPermissionAndRoleAsync(factory, factory.TenantAId, factory.UserAId, perm2);

        var client = factory.CreateClient();
        client.DefaultRequestHeaders.Add("X-Test-User-Id", factory.UserAId.ToString());
        client.DefaultRequestHeaders.Add("X-Tenant-Id", factory.TenantAId.ToString());

        var response1 = await client.GetAsync($"/api/test/permission/{perm1}");
        var response2 = await client.GetAsync($"/api/test/permission/{perm2}");

        Assert.Equal(System.Net.HttpStatusCode.OK, response1.StatusCode);
        Assert.Equal(System.Net.HttpStatusCode.OK, response2.StatusCode);
    }

    [Fact]
    public async Task Inactive_membership_blocks_permission_access()
    {
        using var factory = await CreateFactoryAsync();
        var permCode = $"perm_{Guid.NewGuid():N}";
        await SeedPermissionAndRoleAsync(factory, factory.TenantAId, factory.UserAId, permCode);

        // Deactivate membership
        using (var scope = factory.Services.CreateScope())
        {
            var dbContext = scope.ServiceProvider.GetRequiredService<ECommerceDbContext>();
            var tenantContext = scope.ServiceProvider.GetRequiredService<ITenantContext>();
            tenantContext.SetTenant(factory.TenantAId);

            var membership = await dbContext.Memberships
                .IgnoreQueryFilters()
                .FirstAsync(m => m.UserId == factory.UserAId && m.TenantId == factory.TenantAId);

            membership.Deactivate();
            await dbContext.SaveChangesAsync();

            tenantContext.ClearTenant();
        }

        var client = factory.CreateClient();
        client.DefaultRequestHeaders.Add("X-Test-User-Id", factory.UserAId.ToString());
        client.DefaultRequestHeaders.Add("X-Tenant-Id", factory.TenantAId.ToString());

        var response = await client.GetAsync($"/api/test/permission/{permCode}");
        Assert.Equal(System.Net.HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task Inactive_user_blocks_permission_access()
    {
        using var factory = await CreateFactoryAsync();
        var permCode = $"perm_{Guid.NewGuid():N}";
        await SeedPermissionAndRoleAsync(factory, factory.TenantAId, factory.UserAId, permCode);

        // Deactivate user
        using (var scope = factory.Services.CreateScope())
        {
            var dbContext = scope.ServiceProvider.GetRequiredService<ECommerceDbContext>();

            var user = await dbContext.Users.FindAsync(factory.UserAId);
            user!.Deactivate();
            await dbContext.SaveChangesAsync();
        }

        var client = factory.CreateClient();
        client.DefaultRequestHeaders.Add("X-Test-User-Id", factory.UserAId.ToString());
        client.DefaultRequestHeaders.Add("X-Tenant-Id", factory.TenantAId.ToString());

        var response = await client.GetAsync($"/api/test/permission/{permCode}");
        Assert.Equal(System.Net.HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task Inactive_tenant_blocks_permission_access()
    {
        using var factory = await CreateFactoryAsync();
        var permCode = $"perm_{Guid.NewGuid():N}";
        await SeedPermissionAndRoleAsync(factory, factory.TenantAId, factory.UserAId, permCode);

        // Deactivate tenant
        using (var scope = factory.Services.CreateScope())
        {
            var dbContext = scope.ServiceProvider.GetRequiredService<ECommerceDbContext>();
            var tenantContext = scope.ServiceProvider.GetRequiredService<ITenantContext>();
            tenantContext.SetTenant(factory.TenantAId);

            var tenant = await dbContext.Tenants
                .IgnoreQueryFilters()
                .FirstAsync(t => t.Id == factory.TenantAId);

            tenant.Deactivate();
            await dbContext.SaveChangesAsync();

            tenantContext.ClearTenant();
        }

        var client = factory.CreateClient();
        client.DefaultRequestHeaders.Add("X-Test-User-Id", factory.UserAId.ToString());
        client.DefaultRequestHeaders.Add("X-Tenant-Id", factory.TenantAId.ToString());

        var response = await client.GetAsync($"/api/test/permission/{permCode}");
        Assert.Equal(System.Net.HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task Non_existent_permission_code_returns_forbidden()
    {
        using var factory = await CreateFactoryAsync();
        var client = factory.CreateClient();
        client.DefaultRequestHeaders.Add("X-Test-User-Id", factory.UserAId.ToString());
        client.DefaultRequestHeaders.Add("X-Tenant-Id", factory.TenantAId.ToString());

        var response = await client.GetAsync("/api/test/permission/nonexistent.permission");
        Assert.Equal(System.Net.HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task Permission_endpoint_allows_cross_tenant_access_via_header_when_user_has_membership_in_both()
    {
        using var factory = await CreateFactoryAsync();
        var permCode = $"perm_{Guid.NewGuid():N}";
        // UserA has membership in both TenantA and TenantB
        await SeedPermissionAndRoleAsync(factory, factory.TenantAId, factory.UserAId, permCode);
        await SeedPermissionAndRoleAsync(factory, factory.TenantBId, factory.UserAId, permCode);

        var client = factory.CreateClient();
        client.DefaultRequestHeaders.Add("X-Test-User-Id", factory.UserAId.ToString());

        // Access via TenantA
        client.DefaultRequestHeaders.Add("X-Tenant-Id", factory.TenantAId.ToString());
        var responseA = await client.GetAsync($"/api/test/permission/{permCode}");
        Assert.Equal(System.Net.HttpStatusCode.OK, responseA.StatusCode);

        // Access via TenantB
        client.DefaultRequestHeaders.Remove("X-Tenant-Id");
        client.DefaultRequestHeaders.Add("X-Tenant-Id", factory.TenantBId.ToString());
        var responseB = await client.GetAsync($"/api/test/permission/{permCode}");
        Assert.Equal(System.Net.HttpStatusCode.OK, responseB.StatusCode);
    }

    private async Task SeedPermissionAndRoleAsync(AuthTestFactory factory, Guid tenantId, Guid userId, string permissionCode)
    {
        using var scope = factory.Services.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<ECommerceDbContext>();
        var tenantContext = scope.ServiceProvider.GetRequiredService<ITenantContext>();

        tenantContext.SetTenant(tenantId);

        // Create permission if not exists
        var permission = await dbContext.Permissions
            .IgnoreQueryFilters()
            .FirstOrDefaultAsync(p => p.Code == permissionCode);
        if (permission == null)
        {
            permission = new Permission(permissionCode, permissionCode);
            dbContext.Permissions.Add(permission);
            await dbContext.SaveChangesAsync();
        }

        // Create role with permission
        var role = await dbContext.Roles
            .IgnoreQueryFilters()
            .FirstOrDefaultAsync(r => r.TenantId == tenantId && r.Name == $"Role_{permissionCode}");
        if (role == null)
        {
            role = Role.Create(Guid.NewGuid(), tenantId, $"Role_{permissionCode}");
            role.AddPermission(permission);
            dbContext.Roles.Add(role);
            await dbContext.SaveChangesAsync();

            // Create RolePermission join entry
            dbContext.RolePermissions.Add(new RolePermission
            {
                RoleId = role.Id,
                PermissionCode = permission.Code
            });
            await dbContext.SaveChangesAsync();
        }

        // Assign role to user's membership
        var membership = await dbContext.Memberships
            .IgnoreQueryFilters()
            .FirstAsync(m => m.UserId == userId && m.TenantId == tenantId);

        var membershipRole = await dbContext.MembershipRoles
            .IgnoreQueryFilters()
            .FirstOrDefaultAsync(mr => mr.MembershipId == membership.Id && mr.RoleId == role.Id);
        if (membershipRole == null)
        {
            dbContext.MembershipRoles.Add(new MembershipRole
            {
                MembershipId = membership.Id,
                RoleId = role.Id,
                TenantId = tenantId
            });
            await dbContext.SaveChangesAsync();
        }

        tenantContext.ClearTenant();
    }
}
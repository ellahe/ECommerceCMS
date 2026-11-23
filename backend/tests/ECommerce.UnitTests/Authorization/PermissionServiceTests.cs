using System.Security.Claims;
using ECommerce.Application.Authorization;
using ECommerce.Application.CurrentUser;
using ECommerce.Domain.Memberships;
using ECommerce.Domain.Permissions;
using ECommerce.Domain.Roles;
using ECommerce.Domain.Tenants;
using ECommerce.Domain.Users;
using ECommerce.Infrastructure.Authorization;
using ECommerce.Infrastructure.Persistence;
using ECommerce.Infrastructure.Tenancy;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace ECommerce.UnitTests.Authorization;

public class PermissionServiceTests : IDisposable
{
    private readonly ECommerceDbContext _dbContext;
    private readonly TenantContext _tenantContext;
    private readonly IServiceProvider _serviceProvider;
    private readonly IPermissionService _permissionService;

    public PermissionServiceTests()
    {
        _tenantContext = new TenantContext();
        var dbPath = Path.Combine(Path.GetTempPath(), $"ecommerce_perm_test_{Guid.NewGuid():N}.db");
        var options = new DbContextOptionsBuilder<ECommerceDbContext>()
            .UseSqlite($"DataSource={dbPath}")
            .Options;
        _dbContext = new ECommerceDbContext(options, _tenantContext);
        _dbContext.Database.EnsureCreated();

        var services = new ServiceCollection();
        services.AddScoped(_ => _dbContext);
        services.AddScoped<ITenantContext>(_ => _tenantContext);
        services.AddScoped<ICurrentUser, TestCurrentUser>();
        services.AddScoped<IPermissionService, PermissionService>();
        _serviceProvider = services.BuildServiceProvider();
        _permissionService = _serviceProvider.GetRequiredService<IPermissionService>();
    }

    public void Dispose()
    {
        _dbContext.Dispose();
        if (_serviceProvider is IDisposable disposable)
        {
            disposable.Dispose();
        }
    }

    private Tenant CreateTenant(Guid id, string name, TenantStatus status = TenantStatus.Active)
    {
        var tenant = Tenant.Create(id, name);
        if (status == TenantStatus.Inactive)
        {
            tenant.Deactivate();
        }
        _dbContext.Tenants.Add(tenant);
        _dbContext.SaveChanges();
        return tenant;
    }

    private User CreateUser(Guid id, string email, string name, UserStatus status = UserStatus.Active)
    {
        var user = User.Create(id, email, name);
        if (status == UserStatus.Inactive)
        {
            user.Deactivate();
        }
        _dbContext.Users.Add(user);
        _dbContext.SaveChanges();
        return user;
    }

    private Membership CreateMembership(Guid userId, Guid tenantId, MembershipStatus status = MembershipStatus.Active)
    {
        var user = _dbContext.Users.Find(userId)!;
        var tenant = _dbContext.Tenants.Find(tenantId)!;
        _tenantContext.SetTenant(tenantId);
        var membership = Membership.Create(user, tenant);
        if (status == MembershipStatus.Inactive)
        {
            membership.Deactivate();
        }
        _dbContext.Memberships.Add(membership);
        _dbContext.SaveChanges();
        _tenantContext.ClearTenant();
        return membership;
    }

    private Role CreateRole(Guid id, Guid tenantId, string name, params Permission[] permissions)
    {
        var role = Role.Create(id, tenantId, name);
        foreach (var permission in permissions)
        {
            role.AddPermission(permission);
        }
        _tenantContext.SetTenant(tenantId);
        _dbContext.Roles.Add(role);
        _dbContext.SaveChanges();
        _tenantContext.ClearTenant();

        // Create RolePermission join table entries for EF Core
        foreach (var permission in permissions)
        {
            _dbContext.RolePermissions.Add(new RolePermission
            {
                RoleId = role.Id,
                PermissionCode = permission.Code
            });
        }
        _dbContext.SaveChanges();

        return role;
    }

    private Permission CreatePermission(string code, string? name = null)
    {
        var permission = new Permission(code, name ?? code);
        _dbContext.Permissions.Add(permission);
        _dbContext.SaveChanges();
        return permission;
    }

    private void AssignRoleToMembership(Guid membershipId, Guid roleId)
    {
        var membership = _dbContext.Memberships.Find(membershipId)!;
        var role = _dbContext.Roles.Find(roleId)!;
        var user = _dbContext.Users.Find(membership.UserId)!;
        var tenant = _dbContext.Tenants.Find(membership.TenantId)!;
        _tenantContext.SetTenant(membership.TenantId);
        membership.AddRole(user, tenant, role);

        // Also create the join table entry for EF Core
        _dbContext.MembershipRoles.Add(new MembershipRole
        {
            MembershipId = membershipId,
            RoleId = roleId,
            TenantId = membership.TenantId
        });

        _dbContext.SaveChanges();
        _tenantContext.ClearTenant();
    }

    [Fact]
    public async Task GetPermissionsForCurrentUserAsync_ReturnsEmpty_WhenNotAuthenticated()
    {
        var currentUser = _serviceProvider.GetRequiredService<ICurrentUser>() as TestCurrentUser;
        currentUser!.SetAuthenticated(false);

        var permissions = await _permissionService.GetPermissionsForCurrentUserAsync();

        Assert.Empty(permissions);
    }

    [Fact]
    public async Task GetPermissionsForCurrentUserAsync_ReturnsEmpty_WhenNoTenantContext()
    {
        var currentUser = _serviceProvider.GetRequiredService<ICurrentUser>() as TestCurrentUser;
        currentUser!.SetAuthenticated(true, Guid.NewGuid());

        var permissions = await _permissionService.GetPermissionsForCurrentUserAsync();

        Assert.Empty(permissions);
    }

    [Fact]
    public async Task GetPermissionsForCurrentUserAsync_ReturnsPermissions_WhenUserHasRoleWithPermissions()
    {
        var tenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();

        var tenant = CreateTenant(tenantId, "Test Tenant");
        var user = CreateUser(userId, "test@example.com", "Test User");
        var membership = CreateMembership(userId, tenantId);

        var permission1 = CreatePermission("products.read", "Read Products");
        var permission2 = CreatePermission("products.write", "Write Products");
        var role = CreateRole(Guid.NewGuid(), tenantId, "Admin", permission1, permission2);

        AssignRoleToMembership(membership.Id, role.Id);

        _tenantContext.SetTenant(tenantId);
        var currentUser = _serviceProvider.GetRequiredService<ICurrentUser>() as TestCurrentUser;
        currentUser!.SetAuthenticated(true, userId);

        var permissions = await _permissionService.GetPermissionsForCurrentUserAsync();

        Assert.Equal(2, permissions.Count);
        Assert.Contains("products.read", permissions);
        Assert.Contains("products.write", permissions);
    }

    [Fact]
    public async Task GetPermissionsForCurrentUserAsync_DoesNotIncludePermissionsFromOtherTenant()
    {
        var tenantAId = Guid.NewGuid();
        var tenantBId = Guid.NewGuid();
        var userId = Guid.NewGuid();

        var tenantA = CreateTenant(tenantAId, "Tenant A");
        var tenantB = CreateTenant(tenantBId, "Tenant B");
        var user = CreateUser(userId, "test@example.com", "Test User");

        var membershipA = CreateMembership(userId, tenantAId);
        var membershipB = CreateMembership(userId, tenantBId);

        var permissionA = CreatePermission("tenantA.permission");
        var permissionB = CreatePermission("tenantB.permission");

        var roleA = CreateRole(Guid.NewGuid(), tenantAId, "Role A", permissionA);
        var roleB = CreateRole(Guid.NewGuid(), tenantBId, "Role B", permissionB);

        AssignRoleToMembership(membershipA.Id, roleA.Id);
        AssignRoleToMembership(membershipB.Id, roleB.Id);

        _tenantContext.SetTenant(tenantAId);
        var currentUser = _serviceProvider.GetRequiredService<ICurrentUser>() as TestCurrentUser;
        currentUser!.SetAuthenticated(true, userId);

        var permissions = await _permissionService.GetPermissionsForCurrentUserAsync();

        Assert.Single(permissions);
        Assert.Contains("tenantA.permission", permissions);
        Assert.DoesNotContain("tenantB.permission", permissions);
    }

    [Fact]
    public async Task GetPermissionsForCurrentUserAsync_ReturnsEmpty_WhenMembershipInactive()
    {
        var tenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();

        var tenant = CreateTenant(tenantId, "Test Tenant");
        var user = CreateUser(userId, "test@example.com", "Test User");
        // Create active membership first, then deactivate it
        var membership = CreateMembership(userId, tenantId, MembershipStatus.Active);

        var permission = CreatePermission("products.read");
        var role = CreateRole(Guid.NewGuid(), tenantId, "Admin", permission);
        AssignRoleToMembership(membership.Id, role.Id);

        // Now deactivate the membership (requires tenant context)
        _tenantContext.SetTenant(tenantId);
        membership.Deactivate();
        _dbContext.SaveChanges();
        _tenantContext.ClearTenant();

        _tenantContext.SetTenant(tenantId);
        var currentUser = _serviceProvider.GetRequiredService<ICurrentUser>() as TestCurrentUser;
        currentUser!.SetAuthenticated(true, userId);

        var permissions = await _permissionService.GetPermissionsForCurrentUserAsync();

        Assert.Empty(permissions);
    }

    [Fact]
    public async Task HasPermissionAsync_ReturnsTrue_WhenUserHasPermission()
    {
        var tenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();

        var tenant = CreateTenant(tenantId, "Test Tenant");
        var user = CreateUser(userId, "test@example.com", "Test User");
        var membership = CreateMembership(userId, tenantId);

        var permission = CreatePermission("products.read");
        var role = CreateRole(Guid.NewGuid(), tenantId, "Admin", permission);
        AssignRoleToMembership(membership.Id, role.Id);

        _tenantContext.SetTenant(tenantId);
        var currentUser = _serviceProvider.GetRequiredService<ICurrentUser>() as TestCurrentUser;
        currentUser!.SetAuthenticated(true, userId);

        var hasPermission = await _permissionService.HasPermissionAsync("products.read");

        Assert.True(hasPermission);
    }

    [Fact]
    public async Task HasPermissionAsync_ReturnsFalse_WhenUserLacksPermission()
    {
        var tenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();

        var tenant = CreateTenant(tenantId, "Test Tenant");
        var user = CreateUser(userId, "test@example.com", "Test User");
        var membership = CreateMembership(userId, tenantId);

        var permission = CreatePermission("products.read");
        var role = CreateRole(Guid.NewGuid(), tenantId, "Admin", permission);
        AssignRoleToMembership(membership.Id, role.Id);

        _tenantContext.SetTenant(tenantId);
        var currentUser = _serviceProvider.GetRequiredService<ICurrentUser>() as TestCurrentUser;
        currentUser!.SetAuthenticated(true, userId);

        var hasPermission = await _permissionService.HasPermissionAsync("products.write");

        Assert.False(hasPermission);
    }

    [Fact]
    public async Task HasPermissionAsync_ReturnsFalse_WhenNoTenantContext()
    {
        var currentUser = _serviceProvider.GetRequiredService<ICurrentUser>() as TestCurrentUser;
        currentUser!.SetAuthenticated(true, Guid.NewGuid());

        var hasPermission = await _permissionService.HasPermissionAsync("products.read");

        Assert.False(hasPermission);
    }

    [Fact]
    public async Task HasPermissionAsync_ReturnsFalse_WhenPermissionCodeIsEmpty()
    {
        var currentUser = _serviceProvider.GetRequiredService<ICurrentUser>() as TestCurrentUser;
        currentUser!.SetAuthenticated(true, Guid.NewGuid());

        var hasPermission = await _permissionService.HasPermissionAsync("");
        Assert.False(hasPermission);

        hasPermission = await _permissionService.HasPermissionAsync("   ");
        Assert.False(hasPermission);
    }

    private sealed class TestCurrentUser : ICurrentUser
    {
        private bool _isAuthenticated;
        private Guid? _userId;

        public Guid? UserId => _isAuthenticated ? _userId : null;
        public string? Email => _isAuthenticated ? "test@example.com" : null;
        public IReadOnlyList<string> Permissions => Array.Empty<string>();
        public bool IsAuthenticated => _isAuthenticated && _userId.HasValue;

        public void SetAuthenticated(bool authenticated, Guid? userId = null)
        {
            _isAuthenticated = authenticated;
            _userId = userId;
        }
    }
}
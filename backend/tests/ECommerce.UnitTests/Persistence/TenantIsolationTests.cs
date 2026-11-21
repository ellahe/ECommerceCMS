using ECommerce.Domain.Memberships;
using ECommerce.Domain.Permissions;
using ECommerce.Domain.Roles;
using ECommerce.Domain.Tenants;
using ECommerce.Domain.Users;
using ECommerce.Infrastructure.Persistence;
using ECommerce.Infrastructure.Tenancy;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.UnitTests.Persistence;

public class TenantIsolationTests : IDisposable
{
    private readonly SqliteConnection _connection;
    private readonly ECommerceDbContext _context;
    private readonly TenantContext _tenantContext;

    public TenantIsolationTests()
    {
        _tenantContext = new TenantContext();
        _connection = new SqliteConnection("DataSource=:memory:");
        _connection.Open();
        var options = new DbContextOptionsBuilder<ECommerceDbContext>()
            .UseSqlite(_connection)
            .Options;
        _context = new ECommerceDbContext(options, _tenantContext);
        _context.Database.EnsureCreated();
    }

    public void Dispose()
    {
        _context.Dispose();
        _connection.Dispose();
    }

    private Tenant CreateTenant(Guid id, string name)
    {
        var tenant = Tenant.Create(id, name);
        _context.Tenants.Add(tenant);
        _context.SaveChanges();
        return tenant;
    }

    private User CreateUser(Guid id, string email, string name)
    {
        var user = User.Create(id, email, name);
        _context.Users.Add(user);
        _context.SaveChanges();
        return user;
    }

    [Fact]
    public void Query_with_tenant_context_returns_only_that_tenants_data()
    {
        var tenantA = CreateTenant(Guid.NewGuid(), "Tenant A");
        var tenantB = CreateTenant(Guid.NewGuid(), "Tenant B");

        _tenantContext.SetTenant(tenantA.Id);

        var tenants = _context.Tenants.ToList();
        Assert.Single(tenants);
        Assert.Equal(tenantA.Id, tenants[0].Id);

        var memberships = _context.Memberships.ToList();
        Assert.Empty(memberships);

        var roles = _context.Roles.ToList();
        Assert.Empty(roles);
    }

    [Fact]
    public void Query_without_tenant_context_returns_no_data()
    {
        var tenant = CreateTenant(Guid.NewGuid(), "Tenant A");

        _tenantContext.ClearTenant();

        var tenants = _context.Tenants.ToList();
        Assert.Empty(tenants);

        var roles = _context.Roles.ToList();
        Assert.Empty(roles);
    }

    [Fact]
    public void Tenant_isolation_between_two_tenants()
    {
        var tenantA = CreateTenant(Guid.NewGuid(), "Tenant A");
        var tenantB = CreateTenant(Guid.NewGuid(), "Tenant B");

        _tenantContext.SetTenant(tenantA.Id);
        var roleA = Role.Create(Guid.NewGuid(), tenantA.Id, "Role A");
        _context.Roles.Add(roleA);
        _context.SaveChanges();

        _tenantContext.SetTenant(tenantB.Id);
        var roleB = Role.Create(Guid.NewGuid(), tenantB.Id, "Role B");
        _context.Roles.Add(roleB);
        _context.SaveChanges();

        _tenantContext.SetTenant(tenantA.Id);
        var rolesA = _context.Roles.ToList();
        Assert.Single(rolesA);
        Assert.Equal(tenantA.Id, rolesA[0].TenantId);

        _tenantContext.SetTenant(tenantB.Id);
        var rolesB = _context.Roles.ToList();
        Assert.Single(rolesB);
        Assert.Equal(tenantB.Id, rolesB[0].TenantId);
    }

    [Fact]
    public void Membership_query_is_filtered_by_tenant()
    {
        var tenantA = CreateTenant(Guid.NewGuid(), "Tenant A");
        var tenantB = CreateTenant(Guid.NewGuid(), "Tenant B");
        var user = CreateUser(Guid.NewGuid(), "user@example.com", "User");

        _tenantContext.SetTenant(tenantA.Id);
        var membershipA = Membership.Create(user, tenantA);
        _context.Memberships.Add(membershipA);
        _context.SaveChanges();

        _tenantContext.SetTenant(tenantB.Id);
        var membershipB = Membership.Create(user, tenantB);
        _context.Memberships.Add(membershipB);
        _context.SaveChanges();

        _tenantContext.SetTenant(tenantA.Id);
        var membershipsA = _context.Memberships.ToList();
        Assert.Single(membershipsA);
        Assert.Equal(tenantA.Id, membershipsA[0].TenantId);
    }

    [Fact]
    public void SaveChanges_throws_when_adding_membership_without_tenant_context()
    {
        var tenant = CreateTenant(Guid.NewGuid(), "Tenant A");
        var user = CreateUser(Guid.NewGuid(), "user@example.com", "User");

        _tenantContext.ClearTenant();

        var membership = Membership.Create(user, tenant);
        _context.Memberships.Add(membership);

        var ex = Assert.Throws<InvalidOperationException>(() => _context.SaveChanges());
        Assert.Contains("Tenant context is required", ex.Message);
    }

    [Fact]
    public void SaveChanges_throws_when_adding_role_without_tenant_context()
    {
        var tenant = CreateTenant(Guid.NewGuid(), "Tenant A");

        _tenantContext.ClearTenant();

        var role = Role.Create(Guid.NewGuid(), tenant.Id, "Role");
        _context.Roles.Add(role);

        var ex = Assert.Throws<InvalidOperationException>(() => _context.SaveChanges());
        Assert.Contains("Tenant context is required", ex.Message);
    }

    [Fact]
    public void SaveChanges_throws_when_membership_tenant_id_mismatches_context()
    {
        var tenantA = CreateTenant(Guid.NewGuid(), "Tenant A");
        var tenantB = CreateTenant(Guid.NewGuid(), "Tenant B");
        var user = CreateUser(Guid.NewGuid(), "user@example.com", "User");

        _tenantContext.SetTenant(tenantA.Id);

        var membership = Membership.Create(user, tenantB);
        _context.Memberships.Add(membership);

        var ex = Assert.Throws<InvalidOperationException>(() => _context.SaveChanges());
        Assert.Contains("does not match", ex.Message);
    }

    [Fact]
    public void SaveChanges_throws_when_role_tenant_id_mismatches_context()
    {
        var tenantA = CreateTenant(Guid.NewGuid(), "Tenant A");
        var tenantB = CreateTenant(Guid.NewGuid(), "Tenant B");

        _tenantContext.SetTenant(tenantA.Id);

        var role = Role.Create(Guid.NewGuid(), tenantB.Id, "Role");
        _context.Roles.Add(role);

        var ex = Assert.Throws<InvalidOperationException>(() => _context.SaveChanges());
        Assert.Contains("does not match", ex.Message);
    }

    [Fact]
    public void SaveChanges_throws_when_changing_membership_tenant_id()
    {
        var tenantA = CreateTenant(Guid.NewGuid(), "Tenant A");
        var tenantB = CreateTenant(Guid.NewGuid(), "Tenant B");
        var user = CreateUser(Guid.NewGuid(), "user@example.com", "User");

        _tenantContext.SetTenant(tenantA.Id);
        var membership = Membership.Create(user, tenantA);
        _context.Memberships.Add(membership);
        _context.SaveChanges();

        _tenantContext.SetTenant(tenantB.Id);

        // Force TenantId change through EF Core change tracker
        var entry = _context.Entry(membership);
        entry.Property(nameof(Membership.TenantId)).CurrentValue = tenantB.Id;
        entry.State = EntityState.Modified;

        var ex = Assert.Throws<InvalidOperationException>(() => _context.SaveChanges());
        Assert.Contains("cannot be changed after creation", ex.Message);
    }

    [Fact]
    public async Task SaveChangesAsync_throws_when_changing_membership_tenant_id()
    {
        var tenantA = CreateTenant(Guid.NewGuid(), "Tenant A");
        var tenantB = CreateTenant(Guid.NewGuid(), "Tenant B");
        var user = CreateUser(Guid.NewGuid(), "user@example.com", "User");

        _tenantContext.SetTenant(tenantA.Id);
        var membership = Membership.Create(user, tenantA);
        _context.Memberships.Add(membership);
        _context.SaveChanges();

        _tenantContext.SetTenant(tenantB.Id);

        var entry = _context.Entry(membership);
        entry.Property(nameof(Membership.TenantId)).CurrentValue = tenantB.Id;
        entry.State = EntityState.Modified;

        var ex = await Assert.ThrowsAsync<InvalidOperationException>(() => _context.SaveChangesAsync());
        Assert.Contains("cannot be changed after creation", ex.Message);
    }

    [Fact]
    public void SaveChanges_allows_updating_membership_status_without_changing_tenant_id()
    {
        var tenant = CreateTenant(Guid.NewGuid(), "Tenant A");
        var user = CreateUser(Guid.NewGuid(), "user@example.com", "User");

        _tenantContext.SetTenant(tenant.Id);
        var membership = Membership.Create(user, tenant);
        _context.Memberships.Add(membership);
        _context.SaveChanges();

        membership.Deactivate();

        _context.SaveChanges();

        var retrieved = _context.Memberships.Find(membership.Id);
        Assert.NotNull(retrieved);
        Assert.Equal(MembershipStatus.Inactive, retrieved.Status);
        Assert.Equal(tenant.Id, retrieved.TenantId);
    }

    [Fact]
    public async Task SaveChangesAsync_allows_updating_membership_status_without_changing_tenant_id()
    {
        var tenant = CreateTenant(Guid.NewGuid(), "Tenant A");
        var user = CreateUser(Guid.NewGuid(), "user@example.com", "User");

        _tenantContext.SetTenant(tenant.Id);
        var membership = Membership.Create(user, tenant);
        _context.Memberships.Add(membership);
        _context.SaveChanges();

        membership.Deactivate();

        await _context.SaveChangesAsync();

        var retrieved = _context.Memberships.Find(membership.Id);
        Assert.NotNull(retrieved);
        Assert.Equal(MembershipStatus.Inactive, retrieved.Status);
        Assert.Equal(tenant.Id, retrieved.TenantId);
    }

    [Fact]
    public void Permission_is_not_tenant_filtered()
    {
        var perm = new Permission("products.write", "Write Products");
        _context.Permissions.Add(perm);
        _context.SaveChanges();

        _tenantContext.ClearTenant();

        var perms = _context.Permissions.ToList();
        Assert.Single(perms);
        Assert.Equal("products.write", perms[0].Code);
    }
}

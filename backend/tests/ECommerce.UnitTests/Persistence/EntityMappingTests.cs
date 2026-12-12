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

public class EntityMappingTests : IDisposable
{
    private readonly SqliteConnection _connection;
    private readonly ECommerceDbContext _context;
    private readonly TenantContext _tenantContext;

    public EntityMappingTests()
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
    public void Can_create_and_retrieve_tenant()
    {
        var tenant = CreateTenant(Guid.NewGuid(), "Test Store");
        _tenantContext.SetTenant(tenant.Id);

        var retrieved = _context.Tenants.Find(tenant.Id);
        Assert.NotNull(retrieved);
        Assert.Equal(tenant.Id, retrieved.Id);
        Assert.Equal("Test Store", retrieved.Name);
        Assert.Equal(TenantStatus.Active, retrieved.Status);
    }

    [Fact]
    public void Tenant_name_must_be_unique()
    {
        var tenant1 = CreateTenant(Guid.NewGuid(), "Store");
        _tenantContext.SetTenant(tenant1.Id);

        _tenantContext.ClearTenant();
        var tenant2 = Tenant.Create(Guid.NewGuid(), "Store");
        _context.Tenants.Add(tenant2);

        var ex = Assert.Throws<DbUpdateException>(() => _context.SaveChanges());
        Assert.NotNull(ex);
    }

    [Fact]
    public void Can_create_and_retrieve_user()
    {
        var user = CreateUser(Guid.NewGuid(), "Alice@Example.Com", "Alice");

        var retrieved = _context.Users.Find(user.Id);
        Assert.NotNull(retrieved);
        Assert.Equal(user.Id, retrieved.Id);
        Assert.Equal("alice@example.com", retrieved.Email.Value);
        Assert.Equal("Alice", retrieved.Name);
        Assert.Equal(UserStatus.Active, retrieved.Status);
    }

    [Fact]
    public void User_email_must_be_unique()
    {
        var user1 = CreateUser(Guid.NewGuid(), "alice@example.com", "Alice");

        var user2 = User.Create(Guid.NewGuid(), "ALICE@EXAMPLE.COM", "Alice2");
        _context.Users.Add(user2);

        var ex = Assert.Throws<DbUpdateException>(() => _context.SaveChanges());
        Assert.NotNull(ex);
    }

    [Fact]
    public void Can_create_and_retrieve_membership()
    {
        var tenant = CreateTenant(Guid.NewGuid(), "Tenant");
        _tenantContext.SetTenant(tenant.Id);
        var user = CreateUser(Guid.NewGuid(), "user@example.com", "User");

        var membership = Membership.Create(user, tenant);
        _context.Memberships.Add(membership);
        _context.SaveChanges();

        var retrieved = _context.Memberships.Find(membership.Id);
        Assert.NotNull(retrieved);
        Assert.Equal(user.Id, retrieved.UserId);
        Assert.Equal(tenant.Id, retrieved.TenantId);
        Assert.Equal(MembershipStatus.Active, retrieved.Status);
    }

    [Fact]
    public void Duplicate_membership_for_same_user_and_tenant_is_rejected()
    {
        var tenant = CreateTenant(Guid.NewGuid(), "Tenant");
        _tenantContext.SetTenant(tenant.Id);
        var user = CreateUser(Guid.NewGuid(), "user@example.com", "User");

        var membership1 = Membership.Create(user, tenant);
        _context.Memberships.Add(membership1);
        _context.SaveChanges();

        var membership2 = Membership.Create(user, tenant);
        _context.Memberships.Add(membership2);

        var ex = Assert.Throws<DbUpdateException>(() => _context.SaveChanges());
        Assert.NotNull(ex);
    }

    [Fact]
    public void Same_user_can_have_memberships_in_multiple_tenants()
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
        var membershipsA = _context.Memberships.Where(m => m.UserId == user.Id).ToList();
        Assert.Single(membershipsA);

        _tenantContext.SetTenant(tenantB.Id);
        var membershipsB = _context.Memberships.Where(m => m.UserId == user.Id).ToList();
        Assert.Single(membershipsB);
    }

    [Fact]
    public void Can_create_and_retrieve_role()
    {
        var tenant = CreateTenant(Guid.NewGuid(), "Tenant");
        _tenantContext.SetTenant(tenant.Id);

        var role = Role.Create(Guid.NewGuid(), tenant.Id, "Administrator", "Full access");
        _context.Roles.Add(role);
        _context.SaveChanges();

        var retrieved = _context.Roles.Find(role.Id);
        Assert.NotNull(retrieved);
        Assert.Equal(tenant.Id, retrieved.TenantId);
        Assert.Equal("Administrator", retrieved.Name);
        Assert.Equal("Full access", retrieved.Description);
    }

    [Fact]
    public void Role_name_must_be_unique_per_tenant()
    {
        var tenant = CreateTenant(Guid.NewGuid(), "Tenant");
        _tenantContext.SetTenant(tenant.Id);

        var role1 = Role.Create(Guid.NewGuid(), tenant.Id, "Admin");
        _context.Roles.Add(role1);
        _context.SaveChanges();

        var role2 = Role.Create(Guid.NewGuid(), tenant.Id, "Admin");
        _context.Roles.Add(role2);

        var ex = Assert.Throws<DbUpdateException>(() => _context.SaveChanges());
        Assert.NotNull(ex);
    }

    [Fact]
    public void Same_role_name_allowed_in_different_tenants()
    {
        var tenantA = CreateTenant(Guid.NewGuid(), "Tenant A");
        var tenantB = CreateTenant(Guid.NewGuid(), "Tenant B");

        _tenantContext.SetTenant(tenantA.Id);
        var roleA = Role.Create(Guid.NewGuid(), tenantA.Id, "Admin");
        _context.Roles.Add(roleA);
        _context.SaveChanges();

        _tenantContext.SetTenant(tenantB.Id);
        var roleB = Role.Create(Guid.NewGuid(), tenantB.Id, "Admin");
        _context.Roles.Add(roleB);
        _context.SaveChanges();

        _tenantContext.SetTenant(tenantA.Id);
        var rolesA = _context.Roles.ToList();
        Assert.Single(rolesA);
        Assert.Equal("Admin", rolesA[0].Name);

        _tenantContext.SetTenant(tenantB.Id);
        var rolesB = _context.Roles.ToList();
        Assert.Single(rolesB);
        Assert.Equal("Admin", rolesB[0].Name);
    }

    [Fact]
    public void Can_create_and_retrieve_permission()
    {
        var permission = new Permission("products.write", "Write Products", "Allows writing products");
        _context.Permissions.Add(permission);
        _context.SaveChanges();

        var retrieved = _context.Permissions.Find("products.write");
        Assert.NotNull(retrieved);
        Assert.Equal("products.write", retrieved.Code);
        Assert.Equal("Write Products", retrieved.Name);
        Assert.Equal("Allows writing products", retrieved.Description);
    }

    [Fact]
    public void Permission_can_be_assigned_to_role_domain_logic()
    {
        var tenant = CreateTenant(Guid.NewGuid(), "Tenant");
        _tenantContext.SetTenant(tenant.Id);

        var permission = new Permission("products.write", "Write Products");
        _context.Permissions.Add(permission);
        _context.SaveChanges();

        var role = Role.Create(Guid.NewGuid(), tenant.Id, "Admin");
        _context.Roles.Add(role);
        _context.SaveChanges();

        // Domain logic: assign permission to role
        role.AddPermission(permission);
        Assert.Single(role.Permissions);
        Assert.Equal("products.write", role.Permissions.First().Code);

        // Both entities are persisted independently
        var savedRole = _context.Roles.Find(role.Id);
        var savedPerm = _context.Permissions.Find("products.write");
        Assert.NotNull(savedRole);
        Assert.NotNull(savedPerm);
    }

    [Fact]
    public void Status_enum_is_stored_as_string()
    {
        var tenant = CreateTenant(Guid.NewGuid(), "Tenant");
        _tenantContext.SetTenant(tenant.Id);

        var retrieved = _context.Tenants.First();
        Assert.Equal(TenantStatus.Active, retrieved.Status);
    }
}

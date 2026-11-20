using ECommerce.Domain.Common;
using ECommerce.Domain.Permissions;
using ECommerce.Domain.Roles;
using ECommerce.Domain.Tenants;

namespace ECommerce.UnitTests.Roles;

public class RoleTests
{
    private readonly Guid _tenantId = Guid.NewGuid();

    [Fact]
    public void Create_valid_role()
    {
        var role = Role.Create(Guid.NewGuid(), _tenantId, "Administrator", "Full access");

        Assert.Equal(_tenantId, role.TenantId);
        Assert.Equal("Administrator", role.Name);
        Assert.Equal("Full access", role.Description);
        Assert.Empty(role.Permissions);
    }

    [Fact]
    public void Create_role_with_empty_tenant_id_throws()
    {
        var ex = Assert.Throws<DomainException>(() => Role.Create(Guid.NewGuid(), Guid.Empty, "Admin"));
        Assert.Contains("tenant", ex.Message);
    }

    [Fact]
    public void Create_role_with_blank_name_throws()
    {
        var ex = Assert.Throws<DomainException>(() => Role.Create(Guid.NewGuid(), _tenantId, "   "));
        Assert.Contains("Role name is required", ex.Message);
    }

    [Fact]
    public void Add_permission_to_role()
    {
        var role = Role.Create(Guid.NewGuid(), _tenantId, "Admin");
        var perm = new Permission("products.write", "Write Products");

        role.AddPermission(perm);

        Assert.Single(role.Permissions);
        Assert.Equal("products.write", role.Permissions.First().Code);
    }

    [Fact]
    public void Add_duplicate_permission_throws()
    {
        var role = Role.Create(Guid.NewGuid(), _tenantId, "Admin");
        var perm = new Permission("products.write", "Write Products");
        role.AddPermission(perm);

        var ex = Assert.Throws<DomainException>(() => role.AddPermission(perm));
        Assert.Contains("already assigned", ex.Message);
    }

    [Fact]
    public void Remove_permission_from_role()
    {
        var role = Role.Create(Guid.NewGuid(), _tenantId, "Admin");
        var perm = new Permission("products.write", "Write Products");
        role.AddPermission(perm);
        role.RemovePermission(perm);

        Assert.Empty(role.Permissions);
    }

    [Fact]
    public void Remove_missing_permission_throws()
    {
        var role = Role.Create(Guid.NewGuid(), _tenantId, "Admin");
        var ex = Assert.Throws<DomainException>(() => role.RemovePermission(new Permission("products.write", "Write Products")));
        Assert.Contains("not assigned", ex.Message);
    }

    [Fact]
    public void Permission_equality_by_code()
    {
        var a = new Permission("products.write", "Write Products");
        var b = new Permission("products.write", "Write Products (renamed)");
        var c = new Permission("products.read", "Read Products");

        Assert.True(a == b);
        Assert.Equal(a.GetHashCode(), b.GetHashCode());
        Assert.False(a == c);
    }
}

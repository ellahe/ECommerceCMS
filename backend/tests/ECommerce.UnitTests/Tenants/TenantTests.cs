using ECommerce.Domain.Common;
using ECommerce.Domain.Tenants;

namespace ECommerce.UnitTests.Tenants;

public class TenantTests
{
    [Fact]
    public void Create_valid_tenant_is_active()
    {
        var tenant = Tenant.Create(Guid.NewGuid(), "Store One");

        Assert.Equal(TenantStatus.Active, tenant.Status);
        Assert.Equal("Store One", tenant.Name);
        Assert.NotEqual(Guid.Empty, tenant.Id);
    }

    [Fact]
    public void Create_tenant_with_empty_id_throws()
    {
        var ex = Assert.Throws<DomainException>(() => Tenant.Create(Guid.Empty, "Store One"));
        Assert.Contains("Tenant ID is required", ex.Message);
    }

    [Fact]
    public void Create_tenant_with_blank_name_throws()
    {
        var ex = Assert.Throws<DomainException>(() => Tenant.Create(Guid.NewGuid(), "   "));
        Assert.Contains("Tenant name is required", ex.Message);
    }

    [Fact]
    public void Create_tenant_trims_name()
    {
        var tenant = Tenant.Create(Guid.NewGuid(), "  Store One  ");
        Assert.Equal("Store One", tenant.Name);
    }

    [Fact]
    public void Activate_inactive_tenant_becomes_active()
    {
        var tenant = Tenant.Create(Guid.NewGuid(), "Store One");
        tenant.Deactivate();
        tenant.Activate();

        Assert.Equal(TenantStatus.Active, tenant.Status);
    }

    [Fact]
    public void Activate_already_active_tenant_throws()
    {
        var tenant = Tenant.Create(Guid.NewGuid(), "Store One");
        var ex = Assert.Throws<DomainException>(() => tenant.Activate());
        Assert.Contains("already active", ex.Message);
    }

    [Fact]
    public void Deactivate_active_tenant_becomes_inactive()
    {
        var tenant = Tenant.Create(Guid.NewGuid(), "Store One");
        tenant.Deactivate();
        Assert.Equal(TenantStatus.Inactive, tenant.Status);
    }

    [Fact]
    public void Deactivate_already_inactive_tenant_throws()
    {
        var tenant = Tenant.Create(Guid.NewGuid(), "Store One");
        tenant.Deactivate();
        var ex = Assert.Throws<DomainException>(() => tenant.Deactivate());
        Assert.Contains("already inactive", ex.Message);
    }

    [Fact]
    public void Rename_valid_name_changes_name()
    {
        var tenant = Tenant.Create(Guid.NewGuid(), "Store One");
        tenant.Rename("Store Two");
        Assert.Equal("Store Two", tenant.Name);
    }

    [Fact]
    public void Rename_blank_name_throws()
    {
        var tenant = Tenant.Create(Guid.NewGuid(), "Store One");
        var ex = Assert.Throws<DomainException>(() => tenant.Rename("   "));
        Assert.Contains("Tenant name is required", ex.Message);
    }
}

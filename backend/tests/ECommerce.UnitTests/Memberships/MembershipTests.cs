using ECommerce.Domain.Common;
using ECommerce.Domain.Memberships;
using ECommerce.Domain.Roles;
using ECommerce.Domain.Tenants;
using ECommerce.Domain.Users;

namespace ECommerce.UnitTests.Memberships;

public class MembershipTests
{
    private static User ActiveUser(string email = "user@example.com") =>
        User.Create(Guid.NewGuid(), email, "User");

    private static Tenant ActiveTenant(string name = "Tenant") =>
        Tenant.Create(Guid.NewGuid(), name);

    private static Role RoleIn(Tenant tenant, string name = "Role") =>
        Role.Create(Guid.NewGuid(), tenant.Id, name);

    [Fact]
    public void Create_membership_for_active_user_and_tenant()
    {
        var user = ActiveUser();
        var tenant = ActiveTenant();
        var membership = Membership.Create(user, tenant);

        Assert.Equal(MembershipStatus.Active, membership.Status);
        Assert.Equal(user.Id, membership.UserId);
        Assert.Equal(tenant.Id, membership.TenantId);
        Assert.Empty(membership.Roles);
    }

    [Fact]
    public void Create_membership_for_inactive_user_throws()
    {
        var user = ActiveUser();
        user.Deactivate();
        var tenant = ActiveTenant();

        var ex = Assert.Throws<DomainException>(() => Membership.Create(user, tenant));
        Assert.Contains("inactive user", ex.Message);
    }

    [Fact]
    public void Create_membership_for_inactive_tenant_throws()
    {
        var user = ActiveUser();
        var tenant = ActiveTenant();
        tenant.Deactivate();

        var ex = Assert.Throws<DomainException>(() => Membership.Create(user, tenant));
        Assert.Contains("inactive tenant", ex.Message);
    }

    [Fact]
    public void Ensure_unique_prevents_duplicate_membership()
    {
        var user = ActiveUser();
        var tenant = ActiveTenant();
        var existing = new List<Membership> { Membership.Create(user, tenant) };

        var ex = Assert.Throws<DomainException>(() =>
            Membership.EnsureUnique(existing, user.Id, tenant.Id));
        Assert.Contains("already exists", ex.Message);
    }

    [Fact]
    public void Ensure_unique_allows_different_user_or_tenant()
    {
        var user = ActiveUser();
        var tenant = ActiveTenant();
        var existing = new List<Membership> { Membership.Create(user, tenant) };

        Membership.EnsureUnique(existing, Guid.NewGuid(), tenant.Id);
        Membership.EnsureUnique(existing, user.Id, Guid.NewGuid());
    }

    [Fact]
    public void User_can_have_memberships_in_multiple_tenants()
    {
        var user = ActiveUser();
        var tenantA = ActiveTenant("Tenant A");
        var tenantB = ActiveTenant("Tenant B");

        var membershipA = Membership.Create(user, tenantA);
        var membershipB = Membership.Create(user, tenantB);

        Assert.Equal(2, new List<Membership> { membershipA, membershipB }
            .Count(m => m.UserId == user.Id));
    }

    [Fact]
    public void Activate_and_deactivate_membership()
    {
        var membership = Membership.Create(ActiveUser(), ActiveTenant());
        membership.Deactivate();
        Assert.Equal(MembershipStatus.Inactive, membership.Status);
        membership.Activate();
        Assert.Equal(MembershipStatus.Active, membership.Status);
    }

    [Fact]
    public void Add_role_to_active_membership_same_tenant()
    {
        var user = ActiveUser();
        var tenant = ActiveTenant();
        var membership = Membership.Create(user, tenant);
        var role = RoleIn(tenant, "Admin");

        membership.AddRole(user, tenant, role);

        Assert.Single(membership.Roles);
        Assert.Equal("Admin", membership.Roles.First().Name);
    }

    [Fact]
    public void Add_cross_tenant_role_throws()
    {
        var user = ActiveUser();
        var tenantA = ActiveTenant("Tenant A");
        var tenantB = ActiveTenant("Tenant B");
        var membership = Membership.Create(user, tenantA);
        var roleInB = RoleIn(tenantB, "Role B");

        var ex = Assert.Throws<DomainException>(() => membership.AddRole(user, tenantA, roleInB));
        Assert.Contains("tenant", ex.Message);
    }

    [Fact]
    public void Add_role_to_inactive_membership_throws()
    {
        var user = ActiveUser();
        var tenant = ActiveTenant();
        var membership = Membership.Create(user, tenant);
        membership.Deactivate();
        var role = RoleIn(tenant, "Admin");

        var ex = Assert.Throws<DomainException>(() => membership.AddRole(user, tenant, role));
        Assert.Contains("inactive membership", ex.Message);
    }

    [Fact]
    public void Add_role_for_inactive_user_throws()
    {
        var user = ActiveUser();
        var tenant = ActiveTenant();
        var membership = Membership.Create(user, tenant);
        user.Deactivate();
        var role = RoleIn(tenant, "Admin");

        var ex = Assert.Throws<DomainException>(() => membership.AddRole(user, tenant, role));
        Assert.Contains("inactive user", ex.Message);
    }

    [Fact]
    public void Add_role_for_inactive_tenant_throws()
    {
        var user = ActiveUser();
        var tenant = ActiveTenant();
        var membership = Membership.Create(user, tenant);
        tenant.Deactivate();
        var role = RoleIn(tenant, "Admin");

        var ex = Assert.Throws<DomainException>(() => membership.AddRole(user, tenant, role));
        Assert.Contains("inactive tenant", ex.Message);
    }

    [Fact]
    public void Add_duplicate_role_throws()
    {
        var user = ActiveUser();
        var tenant = ActiveTenant();
        var membership = Membership.Create(user, tenant);
        var role = RoleIn(tenant, "Admin");
        membership.AddRole(user, tenant, role);

        var ex = Assert.Throws<DomainException>(() => membership.AddRole(user, tenant, role));
        Assert.Contains("already assigned", ex.Message);
    }

    [Fact]
    public void Remove_role_from_membership()
    {
        var user = ActiveUser();
        var tenant = ActiveTenant();
        var membership = Membership.Create(user, tenant);
        var role = RoleIn(tenant, "Admin");
        membership.AddRole(user, tenant, role);
        membership.RemoveRole(role);

        Assert.Empty(membership.Roles);
    }
}

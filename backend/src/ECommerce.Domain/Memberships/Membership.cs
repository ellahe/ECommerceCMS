using ECommerce.Domain.Common;
using ECommerce.Domain.Roles;
using ECommerce.Domain.Tenants;
using ECommerce.Domain.Users;
using System.Collections.ObjectModel;

namespace ECommerce.Domain.Memberships;

public sealed class Membership
{
    public Guid Id { get; }
    public Guid UserId { get; }
    public Guid TenantId { get; }
    public MembershipStatus Status { get; private set; }
    private readonly List<Role> _roles = new();
    public IReadOnlyCollection<Role> Roles => _roles.AsReadOnly();
    public DateTimeOffset CreatedAt { get; }
    public DateTimeOffset? UpdatedAt { get; private set; }

    private Membership(Guid id, Guid userId, Guid tenantId, MembershipStatus status, DateTimeOffset createdAt)
    {
        Id = id;
        UserId = userId;
        TenantId = tenantId;
        Status = status;
        CreatedAt = createdAt;
    }

    public static Membership Create(User user, Tenant tenant)
    {
        if (user is null)
        {
            throw new DomainException("User is required.");
        }

        if (tenant is null)
        {
            throw new DomainException("Tenant is required.");
        }

        if (user.Status != UserStatus.Active)
        {
            throw new DomainException("Cannot create a membership for an inactive user.");
        }

        if (tenant.Status != TenantStatus.Active)
        {
            throw new DomainException("Cannot create a membership for an inactive tenant.");
        }

        return new Membership(Guid.NewGuid(), user.Id, tenant.Id, MembershipStatus.Active, DateTimeOffset.UtcNow);
    }

    public static void EnsureUnique(IEnumerable<Membership> existing, Guid userId, Guid tenantId)
    {
        if (existing is null)
        {
            throw new DomainException("Existing memberships are required.");
        }

        if (existing.Any(m => m.UserId == userId && m.TenantId == tenantId))
        {
            throw new DomainException($"A membership already exists for user '{userId}' in tenant '{tenantId}'.");
        }
    }

    public void Activate()
    {
        if (Status == MembershipStatus.Active)
        {
            throw new DomainException("Membership is already active.");
        }

        Status = MembershipStatus.Active;
        UpdatedAt = DateTimeOffset.UtcNow;
    }

    public void Deactivate()
    {
        if (Status == MembershipStatus.Inactive)
        {
            throw new DomainException("Membership is already inactive.");
        }

        Status = MembershipStatus.Inactive;
        UpdatedAt = DateTimeOffset.UtcNow;
    }

    public void AddRole(User user, Tenant tenant, Role role)
    {
        if (user is null)
        {
            throw new DomainException("User is required.");
        }

        if (tenant is null)
        {
            throw new DomainException("Tenant is required.");
        }

        if (role is null)
        {
            throw new DomainException("Role is required.");
        }

        if (Status != MembershipStatus.Active)
        {
            throw new DomainException("Cannot assign a role to an inactive membership.");
        }

        if (user.Status != UserStatus.Active)
        {
            throw new DomainException("Cannot assign a role to a membership of an inactive user.");
        }

        if (tenant.Status != TenantStatus.Active)
        {
            throw new DomainException("Cannot assign a role to a membership of an inactive tenant.");
        }

        if (role.TenantId != TenantId)
        {
            throw new DomainException(
                $"Role '{role.Name}' belongs to tenant '{role.TenantId}' and cannot be assigned to a membership in tenant '{TenantId}'.");
        }

        if (_roles.Any(r => r.Id == role.Id))
        {
            throw new DomainException($"Role '{role.Name}' is already assigned to this membership.");
        }

        _roles.Add(role);
    }

    public void RemoveRole(Role role)
    {
        if (role is null)
        {
            throw new DomainException("Role is required.");
        }

        if (Status != MembershipStatus.Active)
        {
            throw new DomainException("Cannot remove a role from an inactive membership.");
        }

        var existing = _roles.FirstOrDefault(r => r.Id == role.Id);
        if (existing is null)
        {
            throw new DomainException($"Role '{role.Name}' is not assigned to this membership.");
        }

        _roles.Remove(existing);
    }
}

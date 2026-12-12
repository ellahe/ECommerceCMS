using ECommerce.Domain.Common;

namespace ECommerce.Domain.Tenants;

public sealed class Tenant
{
    public Guid Id { get; }
    public string Name { get; private set; }
    public TenantStatus Status { get; private set; }
    public DateTimeOffset CreatedAt { get; }
    public DateTimeOffset? UpdatedAt { get; private set; }

    private Tenant(Guid id, string name, TenantStatus status, DateTimeOffset createdAt)
    {
        Id = id;
        Name = name;
        Status = status;
        CreatedAt = createdAt;
    }

    public static Tenant Create(Guid id, string name)
    {
        if (id == Guid.Empty)
        {
            throw new DomainException("Tenant ID is required.");
        }

        if (string.IsNullOrWhiteSpace(name))
        {
            throw new DomainException("Tenant name is required.");
        }

        var trimmed = name.Trim();
        if (trimmed.Length == 0)
        {
            throw new DomainException("Tenant name is required.");
        }

        return new Tenant(id, trimmed, TenantStatus.Active, DateTimeOffset.UtcNow);
    }

    public void Activate()
    {
        if (Status == TenantStatus.Active)
        {
            throw new DomainException("Tenant is already active.");
        }

        Status = TenantStatus.Active;
        UpdatedAt = DateTimeOffset.UtcNow;
    }

    public void Deactivate()
    {
        if (Status == TenantStatus.Inactive)
        {
            throw new DomainException("Tenant is already inactive.");
        }

        Status = TenantStatus.Inactive;
        UpdatedAt = DateTimeOffset.UtcNow;
    }

    public void Rename(string name)
    {
        if (string.IsNullOrWhiteSpace(name))
        {
            throw new DomainException("Tenant name is required.");
        }

        var trimmed = name.Trim();
        if (trimmed.Length == 0)
        {
            throw new DomainException("Tenant name is required.");
        }

        Name = trimmed;
        UpdatedAt = DateTimeOffset.UtcNow;
    }
}

using ECommerce.Domain.Common;
using ECommerce.Domain.Permissions;
using System.Collections.ObjectModel;

namespace ECommerce.Domain.Roles;

public sealed class Role
{
    public Guid Id { get; }
    public Guid TenantId { get; }
    public string Name { get; private set; }
    public string? Description { get; private set; }
    private readonly List<Permission> _permissions = new();
    public IReadOnlyCollection<Permission> Permissions => _permissions.AsReadOnly();

    private Role(Guid id, Guid tenantId, string name, string? description)
    {
        Id = id;
        TenantId = tenantId;
        Name = name;
        Description = description;
    }

    public static Role Create(Guid id, Guid tenantId, string name, string? description = null)
    {
        if (id == Guid.Empty)
        {
            throw new DomainException("Role ID is required.");
        }

        if (tenantId == Guid.Empty)
        {
            throw new DomainException("Role must belong to a tenant.");
        }

        if (string.IsNullOrWhiteSpace(name))
        {
            throw new DomainException("Role name is required.");
        }

        var trimmed = name.Trim();
        if (trimmed.Length == 0)
        {
            throw new DomainException("Role name is required.");
        }

        return new Role(id, tenantId, trimmed, description);
    }

    public void AddPermission(Permission permission)
    {
        if (permission is null)
        {
            throw new DomainException("Permission is required.");
        }

        if (_permissions.Any(p => p.Code.Equals(permission.Code, StringComparison.Ordinal)))
        {
            throw new DomainException($"Permission '{permission.Code}' is already assigned to this role.");
        }

        _permissions.Add(permission);
    }

    public void RemovePermission(Permission permission)
    {
        if (permission is null)
        {
            throw new DomainException("Permission is required.");
        }

        var existing = _permissions.FirstOrDefault(p => p.Code.Equals(permission.Code, StringComparison.Ordinal));
        if (existing is null)
        {
            throw new DomainException($"Permission '{permission.Code}' is not assigned to this role.");
        }

        _permissions.Remove(existing);
    }

    public void UpdateDetails(string name, string? description)
    {
        if (string.IsNullOrWhiteSpace(name))
        {
            throw new DomainException("Role name is required.");
        }

        var trimmed = name.Trim();
        if (trimmed.Length == 0)
        {
            throw new DomainException("Role name is required.");
        }

        Name = trimmed;
        Description = description;
    }
}

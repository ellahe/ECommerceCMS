using ECommerce.Domain.Common;

namespace ECommerce.Domain.Permissions;

public sealed class Permission : IEquatable<Permission>
{
    public string Code { get; }
    public string Name { get; }
    public string? Description { get; }

    public Permission(string code, string name, string? description = null)
    {
        if (string.IsNullOrWhiteSpace(code))
        {
            throw new DomainException("Permission code is required.");
        }

        Code = code.Trim();
        Name = string.IsNullOrWhiteSpace(name) ? code.Trim() : name.Trim();
        Description = description;
    }

    public bool Equals(Permission? other)
    {
        return other is not null && string.Equals(Code, other.Code, StringComparison.Ordinal);
    }

    public override bool Equals(object? obj)
    {
        return Equals(obj as Permission);
    }

    public override int GetHashCode()
    {
        return Code.GetHashCode(StringComparison.Ordinal);
    }

    public static bool operator ==(Permission? left, Permission? right)
    {
        return Equals(left, right);
    }

    public static bool operator !=(Permission? left, Permission? right)
    {
        return !Equals(left, right);
    }

    public override string ToString()
    {
        return Code;
    }
}

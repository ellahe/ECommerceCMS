using ECommerce.Domain.Common;

namespace ECommerce.Domain.Users;

public sealed class User
{
    public Guid Id { get; }
    public Email Email { get; private set; }
    public string Name { get; private set; }
    public UserStatus Status { get; private set; }
    public DateTimeOffset CreatedAt { get; }
    public DateTimeOffset? UpdatedAt { get; private set; }

    private User()
    {
    }

    private User(Guid id, Email email, string name, UserStatus status, DateTimeOffset createdAt)
    {
        Id = id;
        Email = email;
        Name = name;
        Status = status;
        CreatedAt = createdAt;
    }

    public static User Create(Guid id, string email, string name)
    {
        if (id == Guid.Empty)
        {
            throw new DomainException("User ID is required.");
        }

        var emailValue = Email.From(email);

        if (string.IsNullOrWhiteSpace(name))
        {
            throw new DomainException("User name is required.");
        }

        var trimmedName = name.Trim();
        if (trimmedName.Length == 0)
        {
            throw new DomainException("User name is required.");
        }

        return new User(id, emailValue, trimmedName, UserStatus.Active, DateTimeOffset.UtcNow);
    }

    public void Activate()
    {
        if (Status == UserStatus.Active)
        {
            throw new DomainException("User is already active.");
        }

        Status = UserStatus.Active;
        UpdatedAt = DateTimeOffset.UtcNow;
    }

    public void Deactivate()
    {
        if (Status == UserStatus.Inactive)
        {
            throw new DomainException("User is already inactive.");
        }

        Status = UserStatus.Inactive;
        UpdatedAt = DateTimeOffset.UtcNow;
    }

    public void ChangeEmail(string email)
    {
        Email = Email.From(email);
        UpdatedAt = DateTimeOffset.UtcNow;
    }

    public void ChangeName(string name)
    {
        if (string.IsNullOrWhiteSpace(name))
        {
            throw new DomainException("User name is required.");
        }

        var trimmed = name.Trim();
        if (trimmed.Length == 0)
        {
            throw new DomainException("User name is required.");
        }

        Name = trimmed;
        UpdatedAt = DateTimeOffset.UtcNow;
    }
}

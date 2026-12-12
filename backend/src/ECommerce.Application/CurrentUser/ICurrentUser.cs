namespace ECommerce.Application.CurrentUser;

public interface ICurrentUser
{
    Guid? UserId { get; }

    string? Email { get; }

    IReadOnlyList<string> Permissions { get; }

    bool IsAuthenticated => UserId.HasValue;
}

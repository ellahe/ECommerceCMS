using System.Security.Claims;
using ECommerce.Application.CurrentUser;
using Microsoft.AspNetCore.Http;

namespace ECommerce.Infrastructure.Services.CurrentUser;

public sealed class CurrentUser : ICurrentUser
{
    private readonly IHttpContextAccessor _httpContextAccessor;

    public CurrentUser(IHttpContextAccessor httpContextAccessor)
    {
        _httpContextAccessor = httpContextAccessor;
    }

    public Guid? UserId => TryGetUserId(out var userId) ? userId : null;

    public string? Email => TryGetEmail(out var email) ? email : null;

    public IReadOnlyList<string> Permissions => GetPermissions();

    public bool IsAuthenticated =>
        _httpContextAccessor.HttpContext?.User.Identity?.IsAuthenticated == true
        && UserId.HasValue;

    private bool TryGetUserId(out Guid userId)
    {
        userId = Guid.Empty;

        var context = _httpContextAccessor.HttpContext;
        if (context is null || !context.User.Identity?.IsAuthenticated == true)
        {
            return false;
        }

        var userIdClaim = context.User.FindFirst(ClaimTypes.NameIdentifier) ?? context.User.FindFirst("sub");
        if (userIdClaim is null || string.IsNullOrWhiteSpace(userIdClaim.Value))
        {
            return false;
        }

        return Guid.TryParse(userIdClaim.Value, out userId);
    }

    private bool TryGetEmail(out string? email)
    {
        email = null;

        var context = _httpContextAccessor.HttpContext;
        if (context is null || !context.User.Identity?.IsAuthenticated == true)
        {
            return false;
        }

        var emailClaim = context.User.FindFirst(ClaimTypes.Email) ?? context.User.FindFirst("email");
        if (emailClaim is null || string.IsNullOrWhiteSpace(emailClaim.Value))
        {
            return false;
        }

        email = emailClaim.Value;
        return true;
    }

    private IReadOnlyList<string> GetPermissions()
    {
        var context = _httpContextAccessor.HttpContext;
        if (context is null || !context.User.Identity?.IsAuthenticated == true)
        {
            return new List<string>();
        }

        return context.User
            .FindAll(c => c.Type == "permission" || c.Type == ClaimTypes.Role)
            .Select(c => c.Value)
            .Where(v => !string.IsNullOrWhiteSpace(v))
            .Distinct()
            .ToList();
    }
}

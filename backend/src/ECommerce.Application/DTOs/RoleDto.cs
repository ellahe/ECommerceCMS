namespace ECommerce.Application.DTOs;

public sealed record RoleDto(
    Guid Id,
    Guid TenantId,
    string Name,
    string? Description,
    IReadOnlyList<string> PermissionCodes
);
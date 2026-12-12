using ECommerce.Application.Common;

namespace ECommerce.Application.Commands.Roles;

public sealed record CreateRoleCommand(
    string Name,
    string? Description,
    IReadOnlyList<string> PermissionCodes
) : ICommand<Guid>;
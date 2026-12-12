using ECommerce.Application.Common;

namespace ECommerce.Application.Commands.Roles;

public sealed record UpdateRoleCommand(
    Guid RoleId,
    string Name,
    string? Description
) : ICommand;
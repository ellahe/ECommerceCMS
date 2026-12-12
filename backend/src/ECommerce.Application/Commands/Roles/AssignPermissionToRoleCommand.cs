using ECommerce.Application.Common;

namespace ECommerce.Application.Commands.Roles;

public sealed record AssignPermissionToRoleCommand(
    Guid RoleId,
    string PermissionCode
) : ICommand;
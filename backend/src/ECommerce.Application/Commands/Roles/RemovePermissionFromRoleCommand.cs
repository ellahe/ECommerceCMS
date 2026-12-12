using ECommerce.Application.Common;

namespace ECommerce.Application.Commands.Roles;

public sealed record RemovePermissionFromRoleCommand(
    Guid RoleId,
    string PermissionCode
) : ICommand;
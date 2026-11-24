using ECommerce.Application.Common;
using ECommerce.Application.Commands.Roles;
using ECommerce.Application.Queries.Roles;
using ECommerce.Application.DTOs;

namespace ECommerce.Application.Handlers.Roles;

public interface ICreateRoleCommandHandler : ICommandHandler<CreateRoleCommand, Guid> { }

public interface IUpdateRoleCommandHandler : ICommandHandler<UpdateRoleCommand> { }

public interface IAssignPermissionToRoleCommandHandler : ICommandHandler<AssignPermissionToRoleCommand> { }

public interface IRemovePermissionFromRoleCommandHandler : ICommandHandler<RemovePermissionFromRoleCommand> { }

public interface IGetRoleByIdQueryHandler : IQueryHandler<GetRoleByIdQuery, RoleDto> { }

public interface IGetRolesQueryHandler : IQueryHandler<GetRolesQuery, IReadOnlyList<RoleDto>> { }
using ECommerce.Application.Common;
using ECommerce.Application.DTOs;

namespace ECommerce.Application.Queries.Roles;

public sealed record GetRoleByIdQuery(Guid RoleId) : IQuery<RoleDto>;
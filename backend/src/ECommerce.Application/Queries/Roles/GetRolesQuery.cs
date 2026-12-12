using ECommerce.Application.Common;
using ECommerce.Application.DTOs;

namespace ECommerce.Application.Queries.Roles;

public sealed record GetRolesQuery(int Page = 1, int PageSize = 20) : IQuery<IReadOnlyList<RoleDto>>;
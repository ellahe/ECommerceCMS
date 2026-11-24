using ECommerce.Application.Common;
using ECommerce.Application.DTOs;
using ECommerce.Application.Handlers.Roles;
using ECommerce.Application.Queries.Roles;
using ECommerce.Domain.Roles;
using ECommerce.Infrastructure.Persistence;
using ECommerce.Infrastructure.Tenancy;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Infrastructure.Handlers.Roles;

public sealed class GetRolesQueryHandler(
    ECommerceDbContext dbContext,
    ITenantContext tenantContext) : IGetRolesQueryHandler
{
    public async Task<Result<IReadOnlyList<RoleDto>>> HandleAsync(GetRolesQuery query, CancellationToken cancellationToken = default)
    {
        if (!tenantContext.HasTenant || tenantContext.TenantId is not { } tenantId)
        {
            return Result<IReadOnlyList<RoleDto>>.Failure(Error.Forbidden("Tenant context is required."));
        }

        var page = query.Page < 1 ? 1 : query.Page;
        var pageSize = query.PageSize < 1 ? 20 : query.PageSize > 100 ? 100 : query.PageSize;

        var roles = await dbContext.Roles
            .AsNoTracking()
            .Where(r => r.TenantId == tenantId)
            .OrderBy(r => r.Name)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(cancellationToken);

        var roleIds = roles.Select(r => r.Id).ToList();
        var rolePermissions = await dbContext.RolePermissions
            .AsNoTracking()
            .Where(rp => roleIds.Contains(rp.RoleId))
            .ToListAsync(cancellationToken);

        var permissionLookup = rolePermissions
            .GroupBy(rp => rp.RoleId)
            .ToDictionary(g => g.Key, g => g.Select(rp => rp.PermissionCode).ToList());

        var dtos = roles.Select(role => new RoleDto(
            role.Id,
            role.TenantId,
            role.Name,
            role.Description,
            permissionLookup.GetValueOrDefault(role.Id, [])))
            .ToList();

        return Result<IReadOnlyList<RoleDto>>.Success(dtos);
    }
}
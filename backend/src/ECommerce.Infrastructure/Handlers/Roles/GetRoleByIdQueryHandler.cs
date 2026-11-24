using ECommerce.Application.Common;
using ECommerce.Application.DTOs;
using ECommerce.Application.Handlers.Roles;
using ECommerce.Application.Queries.Roles;
using ECommerce.Domain.Roles;
using ECommerce.Infrastructure.Persistence;
using ECommerce.Infrastructure.Tenancy;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Infrastructure.Handlers.Roles;

public sealed class GetRoleByIdQueryHandler(
    ECommerceDbContext dbContext,
    ITenantContext tenantContext) : IGetRoleByIdQueryHandler
{
    public async Task<Result<RoleDto>> HandleAsync(GetRoleByIdQuery query, CancellationToken cancellationToken = default)
    {
        if (!tenantContext.HasTenant || tenantContext.TenantId is not { } tenantId)
        {
            return Result<RoleDto>.Failure(Error.Forbidden("Tenant context is required."));
        }

        var role = await dbContext.Roles
            .AsNoTracking()
            .IgnoreQueryFilters()
            .FirstOrDefaultAsync(r => r.Id == query.RoleId && r.TenantId == tenantId, cancellationToken);

        if (role is null)
        {
            return Result<RoleDto>.Failure(Error.NotFound($"Role with ID '{query.RoleId}' not found."));
        }

        var permissionCodes = await dbContext.RolePermissions
            .AsNoTracking()
            .Where(rp => rp.RoleId == role.Id)
            .Select(rp => rp.PermissionCode)
            .ToListAsync(cancellationToken);

        var dto = new RoleDto(
            role.Id,
            role.TenantId,
            role.Name,
            role.Description,
            permissionCodes);

        return Result<RoleDto>.Success(dto);
    }
}
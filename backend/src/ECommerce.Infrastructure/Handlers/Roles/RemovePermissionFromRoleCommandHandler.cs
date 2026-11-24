using ECommerce.Application.Common;
using ECommerce.Application.Commands.Roles;
using ECommerce.Application.Handlers.Roles;
using ECommerce.Domain.Permissions;
using ECommerce.Domain.Roles;
using ECommerce.Infrastructure.Persistence;
using ECommerce.Infrastructure.Tenancy;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Infrastructure.Handlers.Roles;

public sealed class RemovePermissionFromRoleCommandHandler(
    ECommerceDbContext dbContext,
    ITenantContext tenantContext) : IRemovePermissionFromRoleCommandHandler
{
    public async Task<Result> HandleAsync(RemovePermissionFromRoleCommand command, CancellationToken cancellationToken = default)
    {
        if (!tenantContext.HasTenant || tenantContext.TenantId is not { } tenantId)
        {
            return Result.Failure(Error.Forbidden("Tenant context is required."));
        }

        var role = await dbContext.Roles
            .IgnoreQueryFilters()
            .FirstOrDefaultAsync(r => r.Id == command.RoleId && r.TenantId == tenantId, cancellationToken);

        if (role is null)
        {
            return Result.Failure(Error.NotFound($"Role with ID '{command.RoleId}' not found."));
        }

        var permission = await dbContext.Permissions
            .IgnoreQueryFilters()
            .FirstOrDefaultAsync(p => p.Code == command.PermissionCode, cancellationToken);

        if (permission is null)
        {
            return Result.Failure(Error.NotFound($"Permission '{command.PermissionCode}' not found."));
        }

        if (!role.Permissions.Any(p => p.Code.Equals(command.PermissionCode, StringComparison.Ordinal)))
        {
            return Result.Failure(Error.Conflict($"Permission '{command.PermissionCode}' is not assigned to this role."));
        }

        role.RemovePermission(permission);

        var rolePermission = await dbContext.RolePermissions
            .FirstOrDefaultAsync(rp => rp.RoleId == role.Id && rp.PermissionCode == command.PermissionCode, cancellationToken);

        if (rolePermission is not null)
        {
            dbContext.RolePermissions.Remove(rolePermission);
        }

        await dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success();
    }
}
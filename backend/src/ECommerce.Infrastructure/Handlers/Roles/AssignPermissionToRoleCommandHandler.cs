using ECommerce.Application.Common;
using ECommerce.Application.Commands.Roles;
using ECommerce.Application.Handlers.Roles;
using ECommerce.Domain.Permissions;
using ECommerce.Domain.Roles;
using ECommerce.Infrastructure.Persistence;
using ECommerce.Infrastructure.Tenancy;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Infrastructure.Handlers.Roles;

public sealed class AssignPermissionToRoleCommandHandler(
    ECommerceDbContext dbContext,
    ITenantContext tenantContext) : IAssignPermissionToRoleCommandHandler
{
    public async Task<Result> HandleAsync(AssignPermissionToRoleCommand command, CancellationToken cancellationToken = default)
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

        if (role.Permissions.Any(p => p.Code.Equals(command.PermissionCode, StringComparison.Ordinal)))
        {
            return Result.Failure(Error.Conflict($"Permission '{command.PermissionCode}' is already assigned to this role."));
        }

        role.AddPermission(permission);

        dbContext.RolePermissions.Add(new RolePermission
        {
            RoleId = role.Id,
            PermissionCode = permission.Code
        });

        await dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success();
    }
}
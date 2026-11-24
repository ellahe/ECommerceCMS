using ECommerce.Application.Common;
using ECommerce.Application.Commands.Roles;
using ECommerce.Application.DTOs;
using ECommerce.Application.Handlers.Roles;
using ECommerce.Domain.Permissions;
using ECommerce.Domain.Roles;
using ECommerce.Infrastructure.Persistence;
using ECommerce.Infrastructure.Tenancy;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Infrastructure.Handlers.Roles;

public sealed class CreateRoleCommandHandler(
    ECommerceDbContext dbContext,
    ITenantContext tenantContext) : ICreateRoleCommandHandler
{
    public async Task<Result<Guid>> HandleAsync(CreateRoleCommand command, CancellationToken cancellationToken = default)
    {
        if (!tenantContext.HasTenant || tenantContext.TenantId is not { } tenantId)
        {
            return Result<Guid>.Failure(Error.Forbidden("Tenant context is required."));
        }

        if (string.IsNullOrWhiteSpace(command.Name))
        {
            return Result<Guid>.Failure(Error.Validation("Role name is required."));
        }

        var trimmedName = command.Name.Trim();
        if (trimmedName.Length == 0)
        {
            return Result<Guid>.Failure(Error.Validation("Role name is required."));
        }

        var existingRole = await dbContext.Roles
            .IgnoreQueryFilters()
            .AnyAsync(r => r.TenantId == tenantId && r.Name == trimmedName, cancellationToken);

        if (existingRole)
        {
            return Result<Guid>.Failure(Error.Conflict($"A role with name '{trimmedName}' already exists in this tenant."));
        }

        var roleId = Guid.NewGuid();
        var role = Role.Create(roleId, tenantId, trimmedName, command.Description);

        var permissions = new List<Permission>();
        foreach (var permissionCode in command.PermissionCodes.Distinct(StringComparer.Ordinal))
        {
            var permission = await dbContext.Permissions
                .IgnoreQueryFilters()
                .FirstOrDefaultAsync(p => p.Code == permissionCode, cancellationToken);

            if (permission is null)
            {
                return Result<Guid>.Failure(Error.NotFound($"Permission '{permissionCode}' not found."));
            }

            role.AddPermission(permission);
            permissions.Add(permission);
        }

        dbContext.Roles.Add(role);

        foreach (var permission in permissions)
        {
            dbContext.RolePermissions.Add(new RolePermission
            {
                RoleId = role.Id,
                PermissionCode = permission.Code
            });
        }

        await dbContext.SaveChangesAsync(cancellationToken);

        return Result<Guid>.Success(role.Id);
    }
}
using ECommerce.Application.Common;
using ECommerce.Application.Commands.Roles;
using ECommerce.Application.Handlers.Roles;
using ECommerce.Domain.Roles;
using ECommerce.Infrastructure.Persistence;
using ECommerce.Infrastructure.Tenancy;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Infrastructure.Handlers.Roles;

public sealed class UpdateRoleCommandHandler(
    ECommerceDbContext dbContext,
    ITenantContext tenantContext) : IUpdateRoleCommandHandler
{
    public async Task<Result> HandleAsync(UpdateRoleCommand command, CancellationToken cancellationToken = default)
    {
        if (!tenantContext.HasTenant || tenantContext.TenantId is not { } tenantId)
        {
            return Result.Failure(Error.Forbidden("Tenant context is required."));
        }

        if (string.IsNullOrWhiteSpace(command.Name))
        {
            return Result.Failure(Error.Validation("Role name is required."));
        }

        var trimmedName = command.Name.Trim();
        if (trimmedName.Length == 0)
        {
            return Result.Failure(Error.Validation("Role name is required."));
        }

        var role = await dbContext.Roles
            .IgnoreQueryFilters()
            .FirstOrDefaultAsync(r => r.Id == command.RoleId && r.TenantId == tenantId, cancellationToken);

        if (role is null)
        {
            return Result.Failure(Error.NotFound($"Role with ID '{command.RoleId}' not found."));
        }

        if (role.Name != trimmedName)
        {
            var duplicateName = await dbContext.Roles
                .IgnoreQueryFilters()
                .AnyAsync(r => r.TenantId == tenantId && r.Name == trimmedName && r.Id != command.RoleId, cancellationToken);

            if (duplicateName)
            {
                return Result.Failure(Error.Conflict($"A role with name '{trimmedName}' already exists in this tenant."));
            }
        }

        role.UpdateDetails(trimmedName, command.Description);

        await dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success();
    }
}
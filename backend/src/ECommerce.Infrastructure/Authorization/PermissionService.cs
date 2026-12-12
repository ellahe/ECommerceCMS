using ECommerce.Application.Authorization;
using ECommerce.Application.CurrentUser;
using ECommerce.Domain.Memberships;
using ECommerce.Domain.Permissions;
using ECommerce.Domain.Roles;
using ECommerce.Domain.Tenants;
using ECommerce.Infrastructure.Persistence;
using ECommerce.Infrastructure.Tenancy;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Infrastructure.Authorization;

public sealed class PermissionService : IPermissionService
{
    private readonly ECommerceDbContext _dbContext;
    private readonly ITenantContext _tenantContext;
    private readonly ICurrentUser _currentUser;

    // For testing
    public ECommerceDbContext DbContext => _dbContext;

    public PermissionService(
        ECommerceDbContext dbContext,
        ITenantContext tenantContext,
        ICurrentUser currentUser)
    {
        _dbContext = dbContext;
        _tenantContext = tenantContext;
        _currentUser = currentUser;
    }

    public async Task<IReadOnlyList<string>> GetPermissionsForCurrentUserAsync(CancellationToken cancellationToken = default)
    {
        if (!_currentUser.IsAuthenticated || _currentUser.UserId is not { } userId)
        {
            return Array.Empty<string>();
        }

        if (!_tenantContext.HasTenant || _tenantContext.TenantId is not { } tenantId)
        {
            return Array.Empty<string>();
        }

        var permissions = await _dbContext.Memberships
            .Where(m => m.UserId == userId && m.TenantId == tenantId && m.Status == MembershipStatus.Active)
            .Join(
                _dbContext.MembershipRoles.Where(mr => mr.TenantId == tenantId),
                m => m.Id,
                mr => mr.MembershipId,
                (m, mr) => mr.RoleId)
            .Join(
                _dbContext.Roles.Where(r => r.TenantId == tenantId),
                roleId => roleId,
                r => r.Id,
                (roleId, r) => r)
            .Join(
                _dbContext.RolePermissions,
                r => r.Id,
                rp => rp.RoleId,
                (r, rp) => rp.PermissionCode)
            .Distinct()
            .ToListAsync(cancellationToken);

        return permissions;
    }

    public async Task<bool> HasPermissionAsync(string permissionCode, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(permissionCode))
        {
            return false;
        }

        if (!_currentUser.IsAuthenticated || _currentUser.UserId is not { } userId)
        {
            return false;
        }

        if (!_tenantContext.HasTenant || _tenantContext.TenantId is not { } tenantId)
        {
            return false;
        }

        var normalizedPermissionCode = permissionCode.Trim();

        var hasPermission = await _dbContext.Memberships
            .Where(m => m.UserId == userId && m.TenantId == tenantId && m.Status == MembershipStatus.Active)
            .Join(
                _dbContext.MembershipRoles.Where(mr => mr.TenantId == tenantId),
                m => m.Id,
                mr => mr.MembershipId,
                (m, mr) => mr.RoleId)
            .Join(
                _dbContext.Roles.Where(r => r.TenantId == tenantId),
                roleId => roleId,
                r => r.Id,
                (roleId, r) => r)
            .Join(
                _dbContext.RolePermissions,
                r => r.Id,
                rp => rp.RoleId,
                (r, rp) => rp.PermissionCode)
            .AnyAsync(p => p == normalizedPermissionCode, cancellationToken);

        return hasPermission;
    }
}
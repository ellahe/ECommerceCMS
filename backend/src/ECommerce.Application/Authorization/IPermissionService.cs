using ECommerce.Application.CurrentUser;

namespace ECommerce.Application.Authorization;

public interface IPermissionService
{
    Task<IReadOnlyList<string>> GetPermissionsForCurrentUserAsync(CancellationToken cancellationToken = default);
    Task<bool> HasPermissionAsync(string permissionCode, CancellationToken cancellationToken = default);
}
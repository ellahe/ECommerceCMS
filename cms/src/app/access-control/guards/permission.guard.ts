import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { PermissionService } from '../services/permission.service';

export const permissionGuard: CanActivateFn = route => {
  const requiredPermission = route.data['permission'] as string | undefined;
  if (!requiredPermission || inject(PermissionService).hasPermission(requiredPermission)) {
    return true;
  }
  return inject(Router).parseUrl('/access-denied');
};

import { Injectable, computed, inject, signal } from '@angular/core';
import { MOCK_AUTHENTICATED_USER_ID } from '../mock-data/session.mock';
import { UsersService } from './users.service';

@Injectable({ providedIn: 'root' })
export class PermissionService {
  private readonly usersService = inject(UsersService);
  private readonly mockUserId = signal(MOCK_AUTHENTICATED_USER_ID);
  readonly currentUser = computed(() => this.usersService.users().find(user => user.id === this.mockUserId()));
  readonly grantedPermissionIds = computed(() => {
    const user = this.currentUser();
    if (!user?.isActive) {
      return new Set<string>();
    }
    return new Set(user.roles.flatMap(role => role.permissions.map(permission => permission.id)));
  });

  hasPermission(permission: string): boolean {
    return this.grantedPermissionIds().has(permission);
  }

  hasAnyPermission(permissions: string[]): boolean {
    const granted = this.grantedPermissionIds();
    return permissions.some(permission => granted.has(permission));
  }

  hasAllPermissions(permissions: string[]): boolean {
    const granted = this.grantedPermissionIds();
    return permissions.every(permission => granted.has(permission));
  }

  setMockUser(userId: string): void {
    this.mockUserId.set(userId);
  }
}

import { Injectable, signal } from '@angular/core';
import type { Role, RoleDraft } from '../models/access-control.models';
import { MOCK_PERMISSIONS } from '../mock-data/permissions.mock';
import { MOCK_ROLES } from '../mock-data/roles.mock';

const permissionById = new Map(MOCK_PERMISSIONS.map(permission => [permission.id, permission]));

@Injectable({ providedIn: 'root' })
export class RolesService {
  private readonly roleState = signal<Role[]>(MOCK_ROLES.map(role => ({ ...role, permissions: [...role.permissions] })));
  readonly roles = this.roleState.asReadonly();

  getById(id: string): Role | undefined {
    return this.roleState().find(role => role.id === id);
  }

  create(draft: RoleDraft): Role {
    const role: Role = {
      id: crypto.randomUUID(),
      name: draft.name.trim(),
      description: draft.description.trim(),
      isSystemRole: false,
      permissions: this.resolvePermissions(draft.permissionIds)
    };
    this.roleState.update(roles => [...roles, role]);
    return role;
  }

  update(id: string, draft: RoleDraft): Role | undefined {
    const existing = this.getById(id);
    if (!existing) {
      return undefined;
    }

    const updated: Role = {
      ...existing,
      name: draft.name.trim(),
      description: draft.description.trim(),
      permissions: this.resolvePermissions(draft.permissionIds)
    };
    this.roleState.update(roles => roles.map(role => role.id === id ? updated : role));
    return updated;
  }

  delete(id: string): boolean {
    const role = this.getById(id);
    if (!role || role.isSystemRole) {
      return false;
    }
    this.roleState.update(roles => roles.filter(candidate => candidate.id !== id));
    return true;
  }

  private resolvePermissions(permissionIds: string[]) {
    return permissionIds
      .map(id => permissionById.get(id))
      .filter(permission => permission !== undefined);
  }
}

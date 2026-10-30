import { Injectable, computed, inject, signal } from '@angular/core';
import type { User, UserDraft, UserRecord } from '../models/access-control.models';
import { MOCK_USER_RECORDS } from '../mock-data/users.mock';
import { RolesService } from './roles.service';

@Injectable({ providedIn: 'root' })
export class UsersService {
  private readonly roleService = inject(RolesService);
  private readonly records = signal<UserRecord[]>(MOCK_USER_RECORDS.map(user => ({ ...user, roleIds: [...user.roleIds] })));
  readonly users = computed(() => this.records().map(record => this.resolveUser(record)));

  getById(id: string): User | undefined {
    return this.users().find(user => user.id === id);
  }

  create(draft: UserDraft): User {
    const record: UserRecord = {
      id: crypto.randomUUID(),
      fullName: draft.fullName.trim(),
      email: draft.email.trim(),
      phoneNumber: draft.phoneNumber.trim(),
      isActive: draft.isActive,
      roleIds: [...new Set(draft.roleIds)],
      createdAt: new Date().toISOString()
    };
    this.records.update(records => [record, ...records]);
    return this.resolveUser(record);
  }

  update(id: string, draft: UserDraft): User | undefined {
    let updatedRecord: UserRecord | undefined;
    this.records.update(records => records.map(record => {
      if (record.id !== id) {
        return record;
      }
      updatedRecord = {
        ...record,
        fullName: draft.fullName.trim(),
        email: draft.email.trim(),
        phoneNumber: draft.phoneNumber.trim(),
        isActive: draft.isActive,
        roleIds: [...new Set(draft.roleIds)]
      };
      return updatedRecord;
    }));
    return updatedRecord ? this.resolveUser(updatedRecord) : undefined;
  }

  setActive(id: string, isActive: boolean): void {
    this.records.update(records => records.map(record => record.id === id ? { ...record, isActive } : record));
  }

  delete(id: string): void {
    this.records.update(records => records.filter(record => record.id !== id));
  }

  removeRoleAssignments(roleId: string): void {
    this.records.update(records => records.map(record => ({
      ...record,
      roleIds: record.roleIds.filter(id => id !== roleId)
    })));
  }

  private resolveUser(record: UserRecord): User {
    const roleById = new Map(this.roleService.roles().map(role => [role.id, role]));
    return {
      id: record.id,
      fullName: record.fullName,
      email: record.email,
      phoneNumber: record.phoneNumber,
      isActive: record.isActive,
      roles: record.roleIds.map(id => roleById.get(id)).filter(role => role !== undefined),
      createdAt: record.createdAt
    };
  }
}

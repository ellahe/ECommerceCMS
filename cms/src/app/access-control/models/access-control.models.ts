import type { AdminLanguage } from '../../navigation/admin-menu.config';

export type LocalizedText = Record<AdminLanguage, string>;

export interface Permission {
  id: string;
  name: string;
  description: string;
  module: string;
  action: string;
}

export interface Role {
  id: string;
  name: string;
  description: string;
  isSystemRole: boolean;
  permissions: Permission[];
  localizedName?: LocalizedText;
  localizedDescription?: LocalizedText;
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  isActive: boolean;
  roles: Role[];
  createdAt: string;
}

export interface UserRecord extends Omit<User, 'roles'> {
  roleIds: string[];
}

export interface UserDraft {
  fullName: string;
  email: string;
  phoneNumber: string;
  isActive: boolean;
  roleIds: string[];
  password?: string;
}

export interface RoleDraft {
  name: string;
  description: string;
  permissionIds: string[];
}

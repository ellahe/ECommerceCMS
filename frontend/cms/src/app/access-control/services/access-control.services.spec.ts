import { TestBed } from '@angular/core/testing';
import type { UserDraft } from '../models/access-control.models';
import { PermissionService } from './permission.service';
import { RolesService } from './roles.service';
import { UsersService } from './users.service';

describe('access-control services', () => {
  let users: UsersService;
  let roles: RolesService;
  let permissions: PermissionService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    users = TestBed.inject(UsersService);
    roles = TestBed.inject(RolesService);
    permissions = TestBed.inject(PermissionService);
  });

  it('resolves multiple role assignments and updates users locally', () => {
    const user = users.getById('user-001');
    expect(user?.roles.map(role => role.id)).toEqual(['role-admin', 'role-inventory-manager']);

    const draft: UserDraft = {
      fullName: 'کاربر آزمایشی',
      email: 'test.user@example.com',
      phoneNumber: '',
      isActive: true,
      roleIds: ['role-viewer']
    };
    const created = users.create(draft);
    expect(users.getById(created.id)?.roles[0]?.id).toBe('role-viewer');

    users.update(created.id, { ...draft, fullName: 'کاربر به‌روزشده', isActive: false });
    expect(users.getById(created.id)?.fullName).toBe('کاربر به‌روزشده');
    expect(users.getById(created.id)?.isActive).toBe(false);

    users.delete(created.id);
    expect(users.getById(created.id)).toBeUndefined();
  });

  it('creates and edits custom roles but prevents deleting system roles', () => {
    const systemRole = roles.getById('role-admin');
    expect(systemRole?.isSystemRole).toBe(true);
    expect(roles.delete('role-admin')).toBe(false);

    const customRole = roles.create({
      name: 'Catalog Editor',
      description: 'Manage catalog entries.',
      permissionIds: ['Products.View', 'Products.Edit']
    });
    expect(customRole.isSystemRole).toBe(false);
    expect(customRole.permissions.map(permission => permission.id)).toEqual(['Products.View', 'Products.Edit']);

    roles.update(customRole.id, { name: 'Catalog Lead', description: 'Manage the catalog.', permissionIds: ['Products.View'] });
    expect(roles.getById(customRole.id)?.name).toBe('Catalog Lead');
    expect(roles.delete(customRole.id)).toBe(true);
  });

  it('combines permissions across roles and reacts to role assignment changes', () => {
    permissions.setMockUser('user-001');
    expect(permissions.hasPermission('Products.Create')).toBe(true);
    expect(permissions.hasPermission('Inventory.StockIn')).toBe(true);
    expect(permissions.hasAnyPermission(['Settings.Edit', 'Products.Create'])).toBe(true);
    expect(permissions.hasAllPermissions(['Products.View', 'Inventory.StockOut'])).toBe(true);
    expect(permissions.hasAllPermissions(['Products.Delete', 'Settings.Edit'])).toBe(false);

    permissions.setMockUser('user-007');
    expect(permissions.hasPermission('Products.View')).toBe(true);
    expect(permissions.hasPermission('Products.Create')).toBe(false);

    users.update('user-007', {
      fullName: 'کیان صادقی',
      email: 'kian.sadeghi@example.com',
      phoneNumber: '+98 935 219 7720',
      isActive: true,
      roleIds: ['role-viewer', 'role-product-manager']
    });
    expect(permissions.hasPermission('Products.Create')).toBe(true);
  });
});

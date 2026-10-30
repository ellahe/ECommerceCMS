import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators, type ValidatorFn } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LucideCheck, LucideShield, LucideSlidersHorizontal } from '@lucide/angular';
import { AdminLanguageService } from '../../../admin-language.service';
import { ACCESS_CONTROL_COPY, accessText, localizedRoleDescription, localizedRoleName } from '../../i18n/access-control.copy';
import type { AccessCopyKey } from '../../i18n/access-control.copy';
import type { Permission, Role } from '../../models/access-control.models';
import { MOCK_PERMISSIONS } from '../../mock-data/permissions.mock';
import { NotificationService } from '../../services/notification.service';
import { RolesService } from '../../services/roles.service';
import { PermissionModuleCard } from '../components/permission-module-card';

interface RoleFormControls {
  name: FormControl<string>;
  description: FormControl<string>;
  permissionIds: FormControl<string[]>;
}

const permissionSelectionValidator: ValidatorFn = control => Array.isArray(control.value) && control.value.length > 0 ? null : { required: true };
const moduleKeys: Partial<Record<string, AccessCopyKey>> = {
  Dashboard: 'dashboard', Products: 'products', Categories: 'categories', Brands: 'brands',
  Orders: 'orders', Inventory: 'inventory', Customers: 'customers', Discounts: 'discounts',
  Payments: 'payments', Shipping: 'shipping', Content: 'content', Reports: 'reports',
  Users: 'usersModule', Roles: 'rolesModule', Settings: 'settings'
};

interface PermissionModule {
  name: string;
  label: string;
  permissions: Permission[];
}

@Component({
  selector: 'app-role-form-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, PermissionModuleCard, LucideCheck, LucideShield, LucideSlidersHorizontal],
  templateUrl: './role-form-page.html',
  styleUrl: './role-form-page.css'
})
export class RoleFormPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly formBuilder = inject(FormBuilder);
  private readonly rolesService = inject(RolesService);
  private readonly notifications = inject(NotificationService);
  protected readonly i18n = inject(AdminLanguageService);
  private readonly roleId = this.route.snapshot.paramMap.get('id');
  protected readonly isEditing = this.roleId !== null;
  protected readonly submitted = signal(false);
  protected readonly form: FormGroup<RoleFormControls> = this.formBuilder.group<RoleFormControls>({
    name: this.formBuilder.nonNullable.control('', [Validators.required, Validators.minLength(2), Validators.maxLength(60)]),
    description: this.formBuilder.nonNullable.control('', Validators.maxLength(300)),
    permissionIds: this.formBuilder.nonNullable.control<string[]>([], permissionSelectionValidator)
  });
  protected readonly selectedPermissionIds = toSignal(this.form.controls.permissionIds.valueChanges, {
    initialValue: this.form.controls.permissionIds.value
  });

  protected readonly permissionModules = computed<PermissionModule[]>(() => {
    const language = this.i18n.language();
    const grouped = new Map<string, Permission[]>();
    for (const permission of MOCK_PERMISSIONS) {
      grouped.set(permission.module, [...(grouped.get(permission.module) ?? []), permission]);
    }
    return [...grouped.entries()].map(([name, permissions]) => {
      const labelKey = moduleKeys[name];
      return { name, label: labelKey ? ACCESS_CONTROL_COPY[language][labelKey] : name, permissions };
    });
  });
  protected readonly selectedPermissionCount = computed(() => this.selectedPermissionIds().length);
  protected readonly allPermissionIds = MOCK_PERMISSIONS.map(permission => permission.id);

  constructor() {
    if (!this.roleId) {
      return;
    }
    const role = this.rolesService.getById(this.roleId);
    if (!role) {
      void this.router.navigateByUrl('/roles');
      return;
    }
    this.form.patchValue({
      name: role.name,
      description: role.description,
      permissionIds: role.permissions.map(permission => permission.id)
    });
  }

  protected text(key: AccessCopyKey): string {
    return accessText(this.i18n.language(), key);
  }

  protected roleName(role: Role): string {
    return localizedRoleName(role, this.i18n.language());
  }

  protected roleDescription(role: Role): string {
    return localizedRoleDescription(role, this.i18n.language());
  }

  protected hasError(controlName: keyof RoleFormControls, errorCode: string): boolean {
    const control = this.form.controls[controlName];
    return control.hasError(errorCode) && (control.touched || control.dirty || this.submitted());
  }

  protected selectAll(): void {
    this.form.controls.permissionIds.setValue([...this.allPermissionIds]);
    this.form.controls.permissionIds.markAsDirty();
  }

  protected deselectAll(): void {
    this.form.controls.permissionIds.setValue([]);
    this.form.controls.permissionIds.markAsDirty();
  }

  protected updateModulePermissions(permissionIds: string[]): void {
    this.form.controls.permissionIds.setValue(permissionIds);
    this.form.controls.permissionIds.markAsDirty();
  }

  protected submit(): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      return;
    }
    const values = this.form.getRawValue();
    const draft = { name: values.name, description: values.description, permissionIds: values.permissionIds };
    if (this.roleId) {
      this.rolesService.update(this.roleId, draft);
    } else {
      this.rolesService.create(draft);
    }
    this.notifications.success(this.text('roleSaved'));
    void this.router.navigateByUrl('/roles');
  }
}

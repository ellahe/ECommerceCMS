import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators, type ValidatorFn } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { LucideCheck, LucideChevronDown, LucideShield, LucideUserRound } from '@lucide/angular';
import { AdminLanguageService } from '../../../admin-language.service';
import { accessText, localizedRoleDescription, localizedRoleName } from '../../i18n/access-control.copy';
import type { AccessCopyKey } from '../../i18n/access-control.copy';
import type { Role } from '../../models/access-control.models';
import { NotificationService } from '../../services/notification.service';
import { RolesService } from '../../services/roles.service';
import { UsersService } from '../../services/users.service';

interface UserFormControls {
  fullName: FormControl<string>;
  email: FormControl<string>;
  phoneNumber: FormControl<string>;
  isActive: FormControl<boolean>;
  roleIds: FormControl<string[]>;
  password: FormControl<string>;
  confirmPassword: FormControl<string>;
  changePassword: FormControl<boolean>;
}

const selectedRoleValidator: ValidatorFn = control => Array.isArray(control.value) && control.value.length > 0 ? null : { required: true };
const passwordConfirmationValidator: ValidatorFn = control => {
  const password = control.get('password')?.value as string;
  const confirmation = control.get('confirmPassword')?.value as string;
  if (!password && !confirmation) {
    return null;
  }
  if (!confirmation) {
    return { confirmPasswordRequired: true };
  }
  return password === confirmation ? null : { passwordsDoNotMatch: true };
};

@Component({
  selector: 'app-user-form-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LucideCheck, LucideChevronDown, LucideShield, LucideUserRound],
  templateUrl: './user-form-page.html',
  styleUrl: './user-form-page.css'
})
export class UserFormPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly formBuilder = inject(FormBuilder);
  private readonly usersService = inject(UsersService);
  private readonly rolesService = inject(RolesService);
  private readonly notifications = inject(NotificationService);
  protected readonly i18n = inject(AdminLanguageService);

  private readonly userId = this.route.snapshot.paramMap.get('id');
  protected readonly isEditing = this.userId !== null;
  protected readonly submitted = signal(false);
  protected readonly roles = this.rolesService.roles;
  protected readonly passwordEntryVisible = signal(!this.isEditing);
  protected readonly form: FormGroup<UserFormControls> = this.formBuilder.group<UserFormControls>({
    fullName: this.formBuilder.nonNullable.control('', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]),
    email: this.formBuilder.nonNullable.control('', [Validators.required, Validators.email]),
    phoneNumber: this.formBuilder.nonNullable.control(''),
    isActive: this.formBuilder.nonNullable.control(true),
    roleIds: this.formBuilder.nonNullable.control<string[]>([], selectedRoleValidator),
    password: this.formBuilder.nonNullable.control('', this.userId ? [] : [Validators.required, Validators.minLength(8)]),
    confirmPassword: this.formBuilder.nonNullable.control('', this.userId ? [] : Validators.required),
    changePassword: this.formBuilder.nonNullable.control(this.userId === null)
  }, { validators: [passwordConfirmationValidator] });

  constructor() {
    if (!this.userId) {
      return;
    }
    const user = this.usersService.getById(this.userId);
    if (!user) {
      void this.router.navigateByUrl('/users');
      return;
    }
    this.form.patchValue({
      fullName: user.fullName,
      email: user.email,
      phoneNumber: user.phoneNumber,
      isActive: user.isActive,
      roleIds: user.roles.map(role => role.id)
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

  protected roleById(roleId: string): Role | undefined {
    return this.roles().find(role => role.id === roleId);
  }

  protected hasError(controlName: keyof UserFormControls, errorCode: string): boolean {
    const control = this.form.controls[controlName];
    return control.hasError(errorCode) && (control.touched || control.dirty);
  }

  protected hasPasswordError(errorCode: string): boolean {
    const control = this.form.controls.password;
    return control.hasError(errorCode) && (control.touched || control.dirty);
  }

  protected toggleRole(roleId: string, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    const selected = this.form.controls.roleIds.value;
    this.form.controls.roleIds.setValue(checked ? [...new Set([...selected, roleId])] : selected.filter(id => id !== roleId));
    this.form.controls.roleIds.markAsTouched();
  }

  protected setPasswordChange(event: Event): void {
    const enabled = (event.target as HTMLInputElement).checked;
    this.passwordEntryVisible.set(enabled);
    this.form.controls.changePassword.setValue(enabled);
    this.form.controls.password.reset('');
    this.form.controls.confirmPassword.reset('');
    this.form.controls.password.setValidators(enabled ? [Validators.required, Validators.minLength(8)] : []);
    this.form.controls.confirmPassword.setValidators(enabled ? Validators.required : []);
    this.form.controls.password.updateValueAndValidity();
    this.form.controls.confirmPassword.updateValueAndValidity();
    this.form.updateValueAndValidity();
  }

  protected submit(): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      return;
    }

    const values = this.form.getRawValue();
    const draft = {
      fullName: values.fullName,
      email: values.email,
      phoneNumber: values.phoneNumber,
      isActive: values.isActive,
      roleIds: values.roleIds,
      password: values.password || undefined
    };

    if (this.userId) {
      this.usersService.update(this.userId, draft);
    } else {
      this.usersService.create(draft);
    }
    this.notifications.success(this.text('userSaved'));
    void this.router.navigateByUrl('/users');
  }
}

import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators, type ValidatorFn } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { LucideCheck, LucideChevronDown, LucideUserRound } from '@lucide/angular';
import { AdminLanguageService } from '../admin-language.service';
import { customerText, type CustomerCopyKey } from './customers.copy';
import type { AddressDraft, Customer, CustomerDraft } from './customer.models';
import { HasPermissionDirective } from '../access-control/directives/has-permission.directive';
import { NotificationService } from '../access-control/services/notification.service';
import { CustomerGroupsService } from './customer-groups.service';
import { CustomersService } from './customers.service';

interface CustomerFormControls {
  fullName: FormControl<string>;
  email: FormControl<string>;
  phoneNumber: FormControl<string>;
  groupId: FormControl<string>;
  status: FormControl<boolean>;
}

const emailValidator: ValidatorFn = control => {
  const value = control.value as string;
  if (!value) {
    return { required: true };
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(value) ? null : { email: true };
};

@Component({
  selector: 'app-customer-form-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LucideCheck, LucideChevronDown, LucideUserRound],
  templateUrl: './customer-form-page.html',
  styleUrl: './customer-form-page.css'
})
export class CustomerFormPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly formBuilder = inject(FormBuilder);
  private readonly customersService = inject(CustomersService);
  private readonly groupsService = inject(CustomerGroupsService);
  private readonly notifications = inject(NotificationService);
  protected readonly i18n = inject(AdminLanguageService);

  private readonly customerId = this.route.snapshot.paramMap.get('id');
  protected readonly isEditing = this.customerId !== null;
  protected readonly submitted = signal(false);
  protected readonly groups = this.groupsService.groups;

  protected readonly form: FormGroup<CustomerFormControls> = this.formBuilder.group<CustomerFormControls>({
    fullName: this.formBuilder.nonNullable.control('', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]),
    email: this.formBuilder.nonNullable.control('', [Validators.required, emailValidator]),
    phoneNumber: this.formBuilder.nonNullable.control(''),
    groupId: this.formBuilder.nonNullable.control(''),
    status: this.formBuilder.nonNullable.control(true)
  });

  constructor() {
    if (!this.customerId) {
      return;
    }
    const customer = this.customersService.getById(this.customerId);
    if (!customer) {
      void this.router.navigateByUrl('/customers/list');
      return;
    }
    this.form.patchValue({
      fullName: customer.fullName,
      email: customer.email,
      phoneNumber: customer.phoneNumber,
      groupId: customer.groupId ?? '',
      status: customer.isActive
    });
  }

  protected text(key: CustomerCopyKey): string {
    return customerText(this.i18n.language(), key);
  }

  protected groupName(groupId: string | null): string {
    if (!groupId) {
      return this.text('selectGroup');
    }
    const group = this.groups().find(g => g.id === groupId);
    return group ? group.name : this.text('selectGroup');
  }

  protected hasError(controlName: keyof CustomerFormControls, errorCode: string): boolean {
    const control = this.form.controls[controlName];
    return control.hasError(errorCode) && (control.touched || control.dirty || this.submitted());
  }

  protected isDuplicateEmail(): boolean {
    const email = this.form.controls.email.value.trim().toLowerCase();
    return this.customersService.emailExists(email, this.customerId ?? undefined);
  }

  protected submit(): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      return;
    }

    if (this.isDuplicateEmail()) {
      this.form.controls.email.setErrors({ ...this.form.controls.email.errors, duplicate: true });
      this.form.controls.email.markAsTouched();
      return;
    }

    const values = this.form.getRawValue();
    const draft: CustomerDraft = {
      fullName: values.fullName,
      email: values.email,
      phoneNumber: values.phoneNumber,
      groupId: values.groupId || null,
      status: values.status ? 'active' : 'inactive',
      isActive: values.status,
      addresses: []
    };

    if (this.customerId) {
      this.customersService.update(this.customerId, draft);
    } else {
      this.customersService.create(draft);
    }
    this.notifications.success(this.text('customerSaved'));
    void this.router.navigateByUrl('/customers/list');
  }
}

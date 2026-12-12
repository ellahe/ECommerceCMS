import { Component, inject, signal } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators, type ValidatorFn } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { LucideCheck, LucideChevronDown, LucideUserRound, LucideMapPin, LucidePlus, LucideTrash2 } from '@lucide/angular';
import { AdminLanguageService } from '../admin-language.service';
import { customerText, type CustomerCopyKey } from './customers.copy';
import type { AddressDraft, AddressType, Customer, CustomerAddress, CustomerDraft } from './customer.models';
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
}

@Component({
  selector: 'app-customer-form-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LucideCheck, LucideChevronDown, LucideUserRound, LucideMapPin, LucidePlus, LucideTrash2],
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

  protected readonly addressFormArray = this.formBuilder.array<FormGroup<{
    id: FormControl<string | null>;
    label: FormControl<string>;
    addressType: FormControl<string>;
    street: FormControl<string>;
    city: FormControl<string>;
    postalCode: FormControl<string>;
    country: FormControl<string>;
    isDefault: FormControl<boolean>;
  }>>([]);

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
    this.populateAddresses(customer.addresses);
  }

  protected text(key: CustomerCopyKey): string {
    return customerText(this.i18n.language(), key);
  }

  protected addressTypeLabel(type: string): string {
    const labelMap: Record<string, CustomerCopyKey> = {
      home: 'addressTypeHome',
      work: 'addressTypeWork',
      other: 'addressTypeOther'
    };
    return this.text(labelMap[type] ?? 'addressTypeHome');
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

  protected get addresses(): FormArray {
    return this.addressFormArray;
  }

  protected addressAt(index: number): FormGroup {
    return this.addresses.controls[index] as FormGroup;
  }

  protected addressControl(index: number, name: string): FormControl {
    return this.addressAt(index).get(name) as FormControl;
  }

  protected populateAddresses(addresses: CustomerAddress[]): void {
    this.addresses.clear();
    for (const addr of addresses) {
      this.addresses.push(this.createAddressGroup(addr.id, addr.label, addr.addressType, addr.street, addr.city, addr.postalCode, addr.country, addr.isDefault));
    }
  }

  private createAddressGroup(id: string | null, label: string, addressType: string, street: string, city: string, postalCode: string, country: string, isDefault: boolean): FormGroup {
    return this.formBuilder.group({
      id: this.formBuilder.nonNullable.control(id ?? null),
      label: this.formBuilder.nonNullable.control(label, [Validators.required, Validators.minLength(2), Validators.maxLength(30)]),
      addressType: this.formBuilder.nonNullable.control(addressType, [Validators.required]),
      street: this.formBuilder.nonNullable.control(street, [Validators.required]),
      city: this.formBuilder.nonNullable.control(city, [Validators.required]),
      postalCode: this.formBuilder.nonNullable.control(postalCode, [Validators.required]),
      country: this.formBuilder.nonNullable.control(country, [Validators.required]),
      isDefault: this.formBuilder.nonNullable.control(isDefault)
    });
  }

  protected addAddress(): void {
    this.addresses.push(this.createAddressGroup(null, '', 'home', '', '', '', '', false));
  }

  protected removeAddress(index: number): void {
    this.addresses.removeAt(index);
    this.ensureSingleDefault();
  }

  protected setDefaultAddress(index: number): void {
    const controls = this.addresses.controls;
    for (let i = 0; i < controls.length; i++) {
      controls[i].get('isDefault')?.setValue(i === index);
    }
  }

  protected ensureSingleDefault(): void {
    const controls = this.addresses.controls;
    let lastDefaultIndex = -1;
    for (let i = 0; i < controls.length; i++) {
      if (controls[i].get('isDefault')?.value === true) {
        lastDefaultIndex = i;
      }
    }
    for (let i = 0; i < controls.length; i++) {
      controls[i].get('isDefault')?.setValue(i === lastDefaultIndex);
    }
    if (lastDefaultIndex === -1 && controls.length > 0) {
      controls[0].get('isDefault')?.setValue(true);
    }
  }

  protected isDefaultAddress(addressIndex: number): boolean {
    return this.addresses.controls[addressIndex].get('isDefault')?.value === true;
  }

  protected submit(): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();
    this.addresses.markAllAsTouched();
    if (this.form.invalid || this.addresses.invalid) {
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
      addresses: this.addresses.controls.map(control => {
        const v = control.getRawValue();
        return {
          id: v.id ?? undefined,
          label: v.label,
          addressType: v.addressType as AddressType,
          street: v.street,
          city: v.city,
          postalCode: v.postalCode,
          country: v.country,
          isDefault: v.isDefault
        };
      })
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

import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideCheck, LucideChevronDown, LucideMapPin, LucidePlus, LucideSearch, LucideTrash2 } from '@lucide/angular';
import { AdminLanguageService } from '../admin-language.service';
import { customerText, type CustomerCopyKey } from './customers.copy';
import type { AddressDraft, Customer, CustomerAddress } from './customer.models';
import { NotificationService } from '../access-control/services/notification.service';
import { CustomersService } from './customers.service';
import { ConfirmDialog } from '../access-control/shared/components/confirm-dialog';

interface AddressFormControls {
  label: FormControl<string>;
  street: FormControl<string>;
  city: FormControl<string>;
  postalCode: FormControl<string>;
  country: FormControl<string>;
  isDefault: FormControl<boolean>;
}

interface AddressWithCustomer {
  address: CustomerAddress;
  customer: Customer;
}

@Component({
  selector: 'app-customer-addresses-page',
  standalone: true,
  imports: [ReactiveFormsModule, ConfirmDialog, LucideCheck, LucideChevronDown, LucideMapPin, LucidePlus, LucideSearch, LucideTrash2],
  templateUrl: './customer-addresses-page.html',
  styleUrl: './customer-addresses-page.css'
})
export class CustomerAddressesPage {
  protected readonly i18n = inject(AdminLanguageService);
  private readonly customersService = inject(CustomersService);
  private readonly notifications = inject(NotificationService);
  private readonly formBuilder = inject(FormBuilder);

  protected readonly searchTerm = signal('');
  protected readonly page = signal(1);
  protected readonly pageSize = 7;
  protected readonly pendingDelete = signal<{ customerId: string; addressId: string } | null>(null);
  protected readonly addingAddress = signal(false);
  protected readonly addressForm: FormGroup<AddressFormControls> = this.formBuilder.group<AddressFormControls>({
    label: this.formBuilder.nonNullable.control('', [Validators.required, Validators.minLength(2), Validators.maxLength(30)]),
    street: this.formBuilder.nonNullable.control('', [Validators.required]),
    city: this.formBuilder.nonNullable.control('', [Validators.required]),
    postalCode: this.formBuilder.nonNullable.control('', [Validators.required]),
    country: this.formBuilder.nonNullable.control('Iran', [Validators.required]),
    isDefault: this.formBuilder.nonNullable.control(false)
  });

  protected readonly addressList = computed(() => {
    const search = this.searchTerm().trim().toLocaleLowerCase();
    const list: AddressWithCustomer[] = [];
    for (const customer of this.customersService.customers()) {
      for (const address of customer.addresses) {
        if (!search ||
          address.label.toLocaleLowerCase().includes(search) ||
          address.street.toLocaleLowerCase().includes(search) ||
          address.city.toLocaleLowerCase().includes(search) ||
          customer.fullName.toLocaleLowerCase().includes(search)) {
          list.push({ address, customer });
        }
      }
    }
    return list;
  });
  protected readonly totalPages = computed(() => Math.max(1, Math.ceil(this.addressList().length / this.pageSize)));
  protected readonly visibleAddresses = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.addressList().slice(start, start + this.pageSize);
  });
  protected readonly firstVisible = computed(() => this.addressList().length ? (this.page() - 1) * this.pageSize + 1 : 0);
  protected readonly lastVisible = computed(() => Math.min(this.page() * this.pageSize, this.addressList().length));

  protected text(key: CustomerCopyKey): string {
    return customerText(this.i18n.language(), key);
  }

  protected updateSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
    this.page.set(1);
  }

  protected clearFilters(): void {
    this.searchTerm.set('');
    this.page.set(1);
  }

  protected goToPage(page: number): void {
    this.page.set(Math.min(Math.max(page, 1), this.totalPages()));
  }

  protected confirmDelete(customerId: string, addressId: string): void {
    this.pendingDelete.set({ customerId, addressId });
  }

  protected deleteAddress(): void {
    const item = this.pendingDelete();
    if (!item) {
      return;
    }
    const customer = this.customersService.getById(item.customerId);
    if (!customer) {
      return;
    }
    this.customersService.update(item.customerId, {
      fullName: customer.fullName,
      email: customer.email,
      phoneNumber: customer.phoneNumber,
      groupId: customer.groupId ?? '',
      status: customer.status,
      isActive: customer.isActive,
      addresses: customer.addresses.filter(addr => addr.id !== item.addressId)
    });
    this.pendingDelete.set(null);
    this.goToPage(this.page());
    this.notifications.success(this.text('addressDeleted'));
  }

  protected toggleAddAddress(): void {
    this.addingAddress.update(v => !v);
    if (!this.addingAddress()) {
      this.addressForm.reset({ label: '', street: '', city: '', postalCode: '', country: 'Iran', isDefault: false });
    }
  }

  protected addAddress(): void {
    this.addressForm.markAllAsTouched();
    if (this.addressForm.invalid) {
      return;
    }
    const customer = this.customersService.customers()[0];
    if (!customer) {
      return;
    }
    const values = this.addressForm.getRawValue();
    const newAddress: CustomerAddress = {
      id: crypto.randomUUID(),
      customerId: customer.id,
      label: values.label,
      street: values.street,
      city: values.city,
      postalCode: values.postalCode,
      country: values.country,
      isDefault: values.isDefault
    };
    const updated = {
      ...customer,
      addresses: [...customer.addresses, newAddress]
    };
    this.customersService.update(customer.id, {
      fullName: updated.fullName,
      email: updated.email,
      phoneNumber: updated.phoneNumber,
      groupId: updated.groupId ?? '',
      status: updated.status,
      isActive: updated.isActive,
      addresses: updated.addresses
    });
    this.addressForm.reset({ label: '', street: '', city: '', postalCode: '', country: 'Iran', isDefault: false });
    this.addingAddress.set(false);
    this.notifications.success(this.text('addressSaved'));
  }

  protected setDefaultAddress(customerId: string, addressId: string): void {
    const customer = this.customersService.getById(customerId);
    if (!customer) {
      return;
    }
    this.customersService.update(customerId, {
      fullName: customer.fullName,
      email: customer.email,
      phoneNumber: customer.phoneNumber,
      groupId: customer.groupId ?? '',
      status: customer.status,
      isActive: customer.isActive,
      addresses: customer.addresses.map(addr => ({
        ...addr,
        isDefault: addr.id === addressId
      }))
    });
    this.notifications.success(this.text('addressSaved'));
  }
}

import { Injectable, signal } from '@angular/core';
import type { AddressDraft, Customer, CustomerAddress, CustomerDraft } from './customer.models';
import { MOCK_CUSTOMERS } from './customers.mock';

@Injectable({ providedIn: 'root' })
export class CustomersService {
  private readonly customerState = signal<Customer[]>(MOCK_CUSTOMERS.map(customer => ({
    ...customer,
    addresses: [...customer.addresses]
  })));
  readonly customers = this.customerState.asReadonly();

  getById(id: string): Customer | undefined {
    return this.customerState().find(customer => customer.id === id);
  }

  create(draft: CustomerDraft): Customer {
    const id = crypto.randomUUID();
    const addresses = this.normalizeAddresses(draft.addresses, id);
    const record: Customer = {
      id,
      fullName: draft.fullName.trim(),
      email: draft.email.trim().toLowerCase(),
      phoneNumber: draft.phoneNumber.trim(),
      groupId: draft.groupId,
      status: draft.status,
      isActive: draft.isActive,
      addresses,
      totalOrders: 0,
      lastOrderDate: null,
      createdAt: new Date().toISOString()
    };
    this.customerState.update(customers => [record, ...customers]);
    return record;
  }

  update(id: string, draft: CustomerDraft): Customer | undefined {
    let updated: Customer | undefined;
    this.customerState.update(customers => customers.map(customer => {
      if (customer.id !== id) {
        return customer;
      }
      const addresses = draft.addresses
        ? this.mergeAddresses(customer.addresses, draft.addresses, customer.id)
        : customer.addresses;
      updated = {
        ...customer,
        fullName: draft.fullName.trim(),
        email: draft.email.trim().toLowerCase(),
        phoneNumber: draft.phoneNumber.trim(),
        groupId: draft.groupId,
        status: draft.status,
        isActive: draft.isActive,
        addresses
      };
      return updated;
    }));
    return updated;
  }

  private normalizeAddresses(addresses: AddressDraft[] | undefined, customerId: string): CustomerAddress[] {
    const list = (addresses ?? []).map(addr => {
      const addressId = crypto.randomUUID();
      return {
        id: addressId,
        customerId,
        label: addr.label.trim(),
        addressType: addr.addressType,
        street: addr.street.trim(),
        city: addr.city.trim(),
        postalCode: addr.postalCode.trim(),
        country: addr.country.trim(),
        isDefault: addr.isDefault === true
      };
    });
    return this.ensureSingleDefault(list);
  }

  private mergeAddresses(existing: CustomerAddress[], drafts: AddressDraft[], customerId: string): CustomerAddress[] {
    const existingById = new Map(existing.map(addr => [addr.id, addr]));
    const merged: CustomerAddress[] = [];

    for (const draft of drafts) {
      if (draft.id && existingById.has(draft.id)) {
        merged.push({
          ...existingById.get(draft.id)!,
          label: draft.label.trim(),
          addressType: draft.addressType,
          street: draft.street.trim(),
          city: draft.city.trim(),
          postalCode: draft.postalCode.trim(),
          country: draft.country.trim(),
          isDefault: draft.isDefault === true
        });
      } else {
        merged.push({
          id: crypto.randomUUID(),
          customerId,
          label: draft.label.trim(),
          addressType: draft.addressType,
          street: draft.street.trim(),
          city: draft.city.trim(),
          postalCode: draft.postalCode.trim(),
          country: draft.country.trim(),
          isDefault: draft.isDefault === true
        });
      }
    }

    return this.ensureSingleDefault(merged);
  }

  private ensureSingleDefault(addresses: CustomerAddress[]): CustomerAddress[] {
    let lastDefaultIndex = -1;
    for (let i = 0; i < addresses.length; i++) {
      if (addresses[i].isDefault) {
        lastDefaultIndex = i;
      }
    }
    return addresses.map((addr, i) => ({
      ...addr,
      isDefault: i === lastDefaultIndex || (lastDefaultIndex === -1 && i === 0)
    }));
  }

  setActive(id: string, isActive: boolean): void {
    this.customerState.update(customers => customers.map(customer =>
      customer.id === id ? { ...customer, isActive, status: isActive ? 'active' : 'inactive' } : customer
    ));
  }

  delete(id: string): void {
    this.customerState.update(customers => customers.filter(customer => customer.id !== id));
  }

  emailExists(email: string, excludeId?: string): boolean {
    const normalized = email.trim().toLowerCase();
    return this.customerState().some(customer =>
      customer.email === normalized && customer.id !== excludeId
    );
  }
}

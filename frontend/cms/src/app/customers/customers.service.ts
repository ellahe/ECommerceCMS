import { Injectable, signal } from '@angular/core';
import type { AddressDraft, Customer, CustomerDraft } from './customer.models';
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
    const record: Customer = {
      id,
      fullName: draft.fullName.trim(),
      email: draft.email.trim().toLowerCase(),
      phoneNumber: draft.phoneNumber.trim(),
      groupId: draft.groupId,
      status: draft.status,
      isActive: draft.isActive,
      addresses: draft.addresses?.map(addr => {
        const addressId = crypto.randomUUID();
        return {
          id: addressId,
          customerId: id,
          label: addr.label,
          street: addr.street,
          city: addr.city,
          postalCode: addr.postalCode,
          country: addr.country,
          isDefault: addr.isDefault
        };
      }) ?? [],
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
      updated = {
        ...customer,
        fullName: draft.fullName.trim(),
        email: draft.email.trim().toLowerCase(),
        phoneNumber: draft.phoneNumber.trim(),
        groupId: draft.groupId,
        status: draft.status,
        isActive: draft.isActive,
        addresses: draft.addresses?.map(addr => {
          const addressId = crypto.randomUUID();
          return {
            id: addressId,
            customerId: customer.id,
            label: addr.label,
            street: addr.street,
            city: addr.city,
            postalCode: addr.postalCode,
            country: addr.country,
            isDefault: addr.isDefault
          };
        }) ?? customer.addresses
      };
      return updated;
    }));
    return updated;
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

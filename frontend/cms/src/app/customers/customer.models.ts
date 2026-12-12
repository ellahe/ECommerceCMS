import type { AdminLanguage } from '../navigation/admin-menu.config';

export type CustomerStatus = 'active' | 'inactive';

export type AddressType = 'home' | 'work' | 'other';

export interface CustomerAddress {
  id: string;
  customerId: string;
  label: string;
  addressType: AddressType;
  street: string;
  city: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export type AddressDraft = Omit<CustomerAddress, 'id' | 'customerId'> & { id?: string };

export interface CustomerGroup {
  id: string;
  name: string;
  localizedName: Record<AdminLanguage, string>;
  description?: string;
  localizedDescription?: Record<AdminLanguage, string>;
  discountPercent: number;
  isActive: boolean;
}

export interface Customer {
  id: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  groupId: string | null;
  status: CustomerStatus;
  isActive: boolean;
  addresses: CustomerAddress[];
  totalOrders: number;
  lastOrderDate: string | null;
  createdAt: string;
}

export type CustomerRecord = Customer;

export type CustomerDraft = Omit<Customer, 'id' | 'totalOrders' | 'lastOrderDate' | 'createdAt' | 'addresses'> & {
  addresses?: AddressDraft[];
};

export interface CustomerGroupDraft {
  name: string;
  description?: string;
  discountPercent: number;
  isActive: boolean;
}

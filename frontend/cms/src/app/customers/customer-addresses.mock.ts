import type { CustomerAddress } from './customer.models';

export const MOCK_CUSTOMER_ADDRESSES: CustomerAddress[] = [
  {
    id: 'address-001',
    customerId: 'customer-001',
    label: 'Home',
    addressType: 'home',
    street: 'تهران، خیابان ولیعصر، پلاک ۱۲۰',
    city: 'تهران',
    postalCode: '15178',
    country: 'Iran',
    isDefault: true
  },
  {
    id: 'address-002',
    customerId: 'customer-002',
    label: 'Work',
    addressType: 'work',
    street: 'اصفهان، خیابان چهارباغ، کوچه ۸',
    city: 'اصفهان',
    postalCode: '81759',
    country: 'Iran',
    isDefault: true
  },
  {
    id: 'address-003',
    customerId: 'customer-005',
    label: 'Office',
    addressType: 'other',
    street: 'تبریز، خیابان آزادی، مجتمع سپهر',
    city: 'تبریز',
    postalCode: '51791',
    country: 'Iran',
    isDefault: true
  },
  {
    id: 'address-004',
    customerId: 'customer-006',
    label: 'Home',
    addressType: 'home',
    street: 'مشهد، احمدآباد، خیابان محتشمی',
    city: 'مشهد',
    postalCode: '91775',
    country: 'Iran',
    isDefault: true
  },
  {
    id: 'address-005',
    customerId: 'customer-006',
    label: 'Work',
    addressType: 'work',
    street: 'مشهد، خیابان ',
    city: 'مشهد',
    postalCode: '91875',
    country: 'Iran',
    isDefault: false
  },
  {
    id: 'address-006',
    customerId: 'customer-008',
    label: 'Home',
    addressType: 'home',
    street: 'تهران، نیاوران، خیابان باهنر',
    city: 'تهران',
    postalCode: '19857',
    country: 'Iran',
    isDefault: true
  }
];

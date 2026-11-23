import type { Customer } from './customer.models';
import { MOCK_CUSTOMER_ADDRESSES } from './customer-addresses.mock';

const addressByCustomer = new Map<string, typeof MOCK_CUSTOMER_ADDRESSES[number][]>();
for (const address of MOCK_CUSTOMER_ADDRESSES) {
  const existing = addressByCustomer.get(address.customerId) ?? [];
  addressByCustomer.set(address.customerId, [...existing, address]);
}

export const MOCK_CUSTOMERS: Customer[] = [
  {
    id: 'customer-001',
    fullName: 'سارا احمدی',
    email: 'sara.ahmadi@example.com',
    phoneNumber: '+98 912 222 1034',
    groupId: 'group-001',
    status: 'active',
    isActive: true,
    addresses: addressByCustomer.get('customer-001') ?? [],
    totalOrders: 5,
    lastOrderDate: '2026-10-28T08:42:00.000Z',
    createdAt: '2025-03-02T11:15:00.000Z'
  },
  {
    id: 'customer-002',
    fullName: 'نیما مرادی',
    email: 'nima.moradi@example.com',
    phoneNumber: '+98 933 518 2041',
    groupId: 'group-002',
    status: 'active',
    isActive: true,
    addresses: addressByCustomer.get('customer-002') ?? [],
    totalOrders: 3,
    lastOrderDate: '2026-10-27T14:15:00.000Z',
    createdAt: '2025-03-19T07:45:00.000Z'
  },
  {
    id: 'customer-003',
    fullName: 'مریم کریمی',
    email: 'maryam.karimi@example.com',
    phoneNumber: '+98 912 870 6612',
    groupId: 'group-001',
    status: 'active',
    isActive: true,
    addresses: addressByCustomer.get('customer-003') ?? [],
    totalOrders: 12,
    lastOrderDate: '2026-10-26T10:06:00.000Z',
    createdAt: '2025-04-04T15:05:00.000Z'
  },
  {
    id: 'customer-004',
    fullName: 'پرهام نادری',
    email: 'parham.naderi@example.com',
    phoneNumber: '+98 901 500 7811',
    groupId: null,
    status: 'inactive',
    isActive: false,
    addresses: addressByCustomer.get('customer-004') ?? [],
    totalOrders: 1,
    lastOrderDate: '2026-10-25T18:31:00.000Z',
    createdAt: '2025-04-18T10:20:00.000Z'
  },
  {
    id: 'customer-005',
    fullName: 'نگار فلاح',
    email: 'negar.fallah@example.com',
    phoneNumber: '+98 912 621 9840',
    groupId: 'group-003',
    status: 'active',
    isActive: true,
    addresses: addressByCustomer.get('customer-005') ?? [],
    totalOrders: 8,
    lastOrderDate: '2026-10-24T09:10:00.000Z',
    createdAt: '2025-05-01T08:10:00.000Z'
  },
  {
    id: 'customer-006',
    fullName: 'کیان صادقی',
    email: 'kian.sadeghi@example.com',
    phoneNumber: '+98 935 219 7720',
    groupId: 'group-002',
    status: 'active',
    isActive: true,
    addresses: addressByCustomer.get('customer-006') ?? [],
    totalOrders: 2,
    lastOrderDate: '2026-10-23T12:55:00.000Z',
    createdAt: '2025-05-12T13:40:00.000Z'
  },
  {
    id: 'customer-007',
    fullName: 'هلیا موسوی',
    email: 'helia.mousavi@example.com',
    phoneNumber: '+98 912 751 3320',
    groupId: null,
    status: 'active',
    isActive: true,
    addresses: addressByCustomer.get('customer-007') ?? [],
    totalOrders: 0,
    lastOrderDate: null,
    createdAt: '2025-05-23T12:00:00.000Z'
  },
  {
    id: 'customer-008',
    fullName: 'آرمان رضایی',
    email: 'arman.rezaei@example.com',
    phoneNumber: '+98 912 345 6789',
    groupId: 'group-001',
    status: 'inactive',
    isActive: false,
    addresses: addressByCustomer.get('customer-008') ?? [],
    totalOrders: 4,
    lastOrderDate: '2026-10-21T07:48:00.000Z',
    createdAt: '2025-02-14T09:30:00.000Z'
  }
];

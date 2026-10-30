import type { UserRecord } from '../models/access-control.models';

export const MOCK_USER_RECORDS: UserRecord[] = [
  {
    id: 'user-001', fullName: 'آرمان رضایی', email: 'arman.rezaei@example.com', phoneNumber: '+98 912 345 6789',
    isActive: true, roleIds: ['role-admin', 'role-inventory-manager'], createdAt: '2025-02-14T09:30:00.000Z'
  },
  {
    id: 'user-002', fullName: 'سارا احمدی', email: 'sara.ahmadi@example.com', phoneNumber: '+98 912 222 1034',
    isActive: true, roleIds: ['role-product-manager'], createdAt: '2025-03-02T11:15:00.000Z'
  },
  {
    id: 'user-003', fullName: 'نیما مرادی', email: 'nima.moradi@example.com', phoneNumber: '+98 933 518 2041',
    isActive: true, roleIds: ['role-order-manager', 'role-support'], createdAt: '2025-03-19T07:45:00.000Z'
  },
  {
    id: 'user-004', fullName: 'مریم کریمی', email: 'maryam.karimi@example.com', phoneNumber: '+98 912 870 6612',
    isActive: false, roleIds: ['role-accountant'], createdAt: '2025-04-04T15:05:00.000Z'
  },
  {
    id: 'user-005', fullName: 'پرهام نادری', email: 'parham.naderi@example.com', phoneNumber: '+98 901 500 7811',
    isActive: true, roleIds: ['role-inventory-manager'], createdAt: '2025-04-18T10:20:00.000Z'
  },
  {
    id: 'user-006', fullName: 'نگار فلاح', email: 'negar.fallah@example.com', phoneNumber: '+98 912 621 9840',
    isActive: true, roleIds: ['role-support'], createdAt: '2025-05-01T08:10:00.000Z'
  },
  {
    id: 'user-007', fullName: 'کیان صادقی', email: 'kian.sadeghi@example.com', phoneNumber: '+98 935 219 7720',
    isActive: true, roleIds: ['role-viewer'], createdAt: '2025-05-12T13:40:00.000Z'
  },
  {
    id: 'user-008', fullName: 'هلیا موسوی', email: 'helia.mousavi@example.com', phoneNumber: '+98 912 751 3320',
    isActive: true, roleIds: ['role-product-manager', 'role-accountant'], createdAt: '2025-05-23T12:00:00.000Z'
  }
];

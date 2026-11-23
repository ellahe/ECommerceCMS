import type { Campaign } from './campaign.models';

export const MOCK_CAMPAIGNS: Campaign[] = [
  {
    id: 'campaign-001',
    name: 'Spring Sales Campaign',
    description: 'Spring season promotional campaign with welcome and summer discounts',
    startDate: '2026-03-01T00:00:00.000Z',
    endDate: '2026-05-31T23:59:59.000Z',
    status: 'active',
    scope: 'order',
    discounts: [
      { discountId: 'discount-001', code: 'WELCOME10', name: 'Welcome Discount', type: 'percentage', value: 10 },
      { discountId: 'discount-002', code: 'SUMMER2026', name: 'Summer Sale', type: 'percentage', value: 20 }
    ],
    createdAt: '2026-02-15T08:00:00.000Z',
    updatedAt: '2026-03-01T08:00:00.000Z'
  },
  {
    id: 'campaign-002',
    name: 'Electronics Promotion',
    description: 'Electronics category promotion campaign',
    startDate: '2026-07-01T00:00:00.000Z',
    endDate: '2026-09-30T23:59:59.000Z',
    status: 'active',
    scope: 'categories',
    categoryIds: ['electronics'],
    discounts: [
      { discountId: 'discount-004', code: 'ELEC15', name: 'Electronics 15% Off', type: 'percentage', value: 15 }
    ],
    createdAt: '2026-06-20T10:00:00.000Z',
    updatedAt: '2026-06-20T10:00:00.000Z'
  },
  {
    id: 'campaign-003',
    name: 'Black Friday Campaign',
    description: 'Major Black Friday shopping campaign',
    startDate: '2026-11-20T00:00:00.000Z',
    endDate: '2026-11-30T23:59:59.000Z',
    status: 'scheduled',
    scope: 'order',
    discounts: [
      { discountId: 'discount-005', code: 'BF2026', name: 'Black Friday', type: 'percentage', value: 30 }
    ],
    createdAt: '2026-10-01T08:00:00.000Z',
    updatedAt: '2026-10-01T08:00:00.000Z'
  },
  {
    id: 'campaign-004',
    name: 'Year-End Clearance',
    description: 'End of year clearance campaign',
    startDate: '2026-12-01T00:00:00.000Z',
    endDate: '2026-12-31T23:59:59.000Z',
    status: 'inactive',
    scope: 'order',
    discounts: [],
    createdAt: '2026-11-01T08:00:00.000Z',
    updatedAt: '2026-11-01T08:00:00.000Z'
  }
];

import type { ShippingMethod } from './shipping-method.models';

export const MOCK_SHIPPING_METHODS: ShippingMethod[] = [
  {
    id: 'shipping-001',
    name: 'Standard Delivery',
    description: 'Reliable doorstep delivery across the country.',
    cost: 45000,
    estimatedDeliveryTime: '3-5 business days',
    isActive: true,
    createdAt: '2025-01-12T09:00:00.000Z',
    updatedAt: '2025-06-04T11:30:00.000Z'
  },
  {
    id: 'shipping-002',
    name: 'Express Delivery',
    description: 'Fast delivery for urgent orders.',
    cost: 120000,
    estimatedDeliveryTime: '1-2 business days',
    isActive: true,
    createdAt: '2025-01-12T09:10:00.000Z',
    updatedAt: '2025-06-04T11:35:00.000Z'
  },
  {
    id: 'shipping-003',
    name: 'Same-Day Delivery',
    description: 'Delivered to your door the same day.',
    cost: 250000,
    estimatedDeliveryTime: 'Same day (order before 12:00)',
    isActive: true,
    createdAt: '2025-02-01T10:00:00.000Z',
    updatedAt: '2025-07-18T08:20:00.000Z'
  },
  {
    id: 'shipping-004',
    name: 'Free In-Store Pickup',
    description: 'Collect your order from the nearest store.',
    cost: 0,
    estimatedDeliveryTime: 'Ready in 2 hours',
    isActive: true,
    createdAt: '2025-02-14T13:15:00.000Z',
    updatedAt: '2025-08-02T16:40:00.000Z'
  },
  {
    id: 'shipping-005',
    name: 'Economy Shipping',
    description: 'Low-cost delivery for non-urgent orders.',
    cost: 25000,
    estimatedDeliveryTime: '7-10 business days',
    isActive: false,
    createdAt: '2025-03-03T07:45:00.000Z',
    updatedAt: '2025-09-10T09:05:00.000Z'
  },
  {
    id: 'shipping-006',
    name: 'International Shipping',
    description: 'Worldwide delivery with tracking.',
    cost: 850000,
    estimatedDeliveryTime: '10-15 business days',
    isActive: true,
    createdAt: '2025-04-21T14:30:00.000Z',
    updatedAt: '2025-10-01T12:00:00.000Z'
  },
  {
    id: 'shipping-007',
    name: 'Weekend Delivery',
    description: 'Weekend delivery for selected cities.',
    cost: 180000,
    estimatedDeliveryTime: 'Saturday and Sunday',
    isActive: false,
    createdAt: '2025-05-08T08:10:00.000Z',
    updatedAt: '2025-10-19T15:25:00.000Z'
  },
  {
    id: 'shipping-008',
    name: 'Drone Delivery',
    description: 'Rapid delivery in supported urban areas.',
    cost: 420000,
    estimatedDeliveryTime: 'Within 60 minutes',
    isActive: true,
    createdAt: '2025-06-16T11:20:00.000Z',
    updatedAt: '2025-11-22T10:45:00.000Z'
  }
];

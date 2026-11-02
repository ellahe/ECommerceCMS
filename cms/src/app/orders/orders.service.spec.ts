import { TestBed } from '@angular/core/testing';
import type { OrderDraft } from './order.models';
import { OrdersService } from './orders.service';

const draft: OrderDraft = {
  customerName: 'آزمایش مشتری',
  email: 'order.test@example.com',
  phoneNumber: '+98 912 111 2233',
  status: 'pending',
  paymentStatus: 'paid',
  items: [{ productId: 'product-001', productName: 'هدفون بی‌سیم نوا', sku: 'NAVA-1001', quantity: 2, unitPrice: 2490000 }],
  subtotal: 4980000,
  shippingCost: 85000,
  total: 5065000,
  currency: 'IRR',
  shippingAddress: 'تهران',
  note: ''
};

describe('OrdersService', () => {
  let orders: OrdersService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    orders = TestBed.inject(OrdersService);
  });

  it('creates, updates, and deletes orders in the local signal store', () => {
    const created = orders.create(draft);
    expect(orders.getById(created.id)?.orderNumber).toMatch(/^ORD-/);

    orders.update(created.id, { ...draft, status: 'completed', total: 5100000 });
    expect(orders.getById(created.id)?.status).toBe('completed');
    expect(orders.getById(created.id)?.total).toBe(5100000);

    expect(orders.delete(created.id)).toBe(true);
    expect(orders.getById(created.id)).toBeUndefined();
  });

  it('updates order status without replacing its customer or items', () => {
    const before = orders.getById('order-001');
    orders.setStatus('order-001', 'processing');
    const after = orders.getById('order-001');

    expect(after?.status).toBe('processing');
    expect(after?.customerName).toBe(before?.customerName);
    expect(after?.items).toEqual(before?.items);
  });
});

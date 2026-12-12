import { TestBed } from '@angular/core/testing';
import type { OrderDraft } from './order.models';
import { OrdersService } from './orders.service';

const draft: OrderDraft = {
  customerId: 'customer-001',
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
    expect(orders.getById(created.id)?.customerId).toBe('customer-001');

    orders.update(created.id, { ...draft, status: 'completed', total: 5100000, customerId: 'customer-002' });
    expect(orders.getById(created.id)?.status).toBe('completed');
    expect(orders.getById(created.id)?.total).toBe(5100000);
    expect(orders.getById(created.id)?.customerId).toBe('customer-002');

    expect(orders.delete(created.id)).toBe(true);
    expect(orders.getById(created.id)).toBeUndefined();
  });

  it('updates order status without replacing its customer or items', () => {
    const before = orders.getById('order-001');
    orders.setStatus('order-001', 'processing');
    const after = orders.getById('order-001');

    expect(after?.status).toBe('processing');
    expect(after?.customerName).toBe(before?.customerName);
    expect(after?.customerId).toBe(before?.customerId);
    expect(after?.items).toEqual(before?.items);
  });

  it('resolves customer name and contact from customerId on create', () => {
    const created = orders.create(draft);
    const customer = orders.getById(created.id)!;
    expect(customer.customerId).toBe('customer-001');
    expect(customer.customerName).toBe('سارا احمدی');
    expect(customer.email).toBe('sara.ahmadi@example.com');
    expect(customer.phoneNumber).toBe('+98 912 222 1034');
  });

  it('resolves customer name and contact from customerId on update', () => {
    orders.update('order-001', { ...draft, customerId: 'customer-003' });
    const updated = orders.getById('order-001')!;
    expect(updated.customerId).toBe('customer-003');
    expect(updated.customerName).toBe('مریم کریمی');
    expect(updated.email).toBe('maryam.karimi@example.com');
  });

  it('customerExists returns true for valid customer', () => {
    expect(orders.customerExists('customer-001')).toBe(true);
  });

  it('customerExists returns false for invalid customer', () => {
    expect(orders.customerExists('unknown-customer')).toBe(false);
  });

  it('mock orders reference valid customers', () => {
    orders.orders().forEach(order => {
      expect(orders.customerExists(order.customerId)).toBe(true);
    });
  });
});

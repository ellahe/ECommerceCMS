import { TestBed } from '@angular/core/testing';
import type { ShippingMethodDraft } from './shipping-method.models';
import { ShippingMethodsService } from './shipping-methods.service';

const createDraft = (overrides: Partial<ShippingMethodDraft> = {}): ShippingMethodDraft => ({
  name: 'Test Shipping',
  description: 'A test shipping method',
  cost: 50000,
  estimatedDeliveryTime: '2-3 business days',
  isActive: true,
  ...overrides
});

describe('ShippingMethodsService', () => {
  let service: ShippingMethodsService;

  beforeEach(() => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    service = TestBed.inject(ShippingMethodsService);
  });

  it('seeds in-memory state from mock shipping methods', () => {
    expect(service.methods().length).toBeGreaterThan(0);
    expect(service.getById('shipping-001')?.name).toBe('Standard Delivery');
  });

  it('creates, updates, and deletes shipping methods in the shared signal store', () => {
    const created = service.create(createDraft());
    expect(service.getById(created.id)?.name).toBe('Test Shipping');
    expect(created.isActive).toBe(true);

    service.update(created.id, createDraft({ name: 'Test Shipping Updated', cost: 75000 }));
    expect(service.getById(created.id)?.name).toBe('Test Shipping Updated');
    expect(service.getById(created.id)?.cost).toBe(75000);

    expect(service.delete(created.id)).toBe(true);
    expect(service.getById(created.id)).toBeUndefined();
  });

  it('checks method name uniqueness with trimmed, case-insensitive comparison', () => {
    expect(service.nameExists('  Standard Delivery  ')).toBe(true);
    expect(service.nameExists('STANDARD DELIVERY')).toBe(true);
    expect(service.nameExists('standard delivery')).toBe(true);
    expect(service.nameExists('New Shipping Method')).toBe(false);
    expect(service.nameExists('Standard Delivery', 'shipping-001')).toBe(false);
  });

  it('toggles active status and exposes active/inactive lists', () => {
    expect(service.getById('shipping-001')?.isActive).toBe(true);
    const updated = service.setActive('shipping-001', false);
    expect(updated?.isActive).toBe(false);
    expect(service.getById('shipping-001')?.isActive).toBe(false);
    expect(service.inactiveMethods().some(method => method.id === 'shipping-001')).toBe(true);
    expect(service.activeMethods().some(method => method.id === 'shipping-001')).toBe(false);

    service.setActive('shipping-001', true);
    expect(service.activeMethods().some(method => method.id === 'shipping-001')).toBe(true);
  });

  it('returns undefined or false for unknown method ids', () => {
    expect(service.getById('missing-method')).toBeUndefined();
    expect(service.update('missing-method', createDraft())).toBeUndefined();
    expect(service.setActive('missing-method', false)).toBeUndefined();
    expect(service.delete('missing-method')).toBe(false);
  });

  it('exposes a read-only signal that reacts to changes', () => {
    const initial = service.methods().length;
    const created = service.create(createDraft({ name: 'Reactive Shipping' }));
    expect(service.methods()).toHaveLength(initial + 1);

    service.delete(created.id);
    expect(service.methods()).toHaveLength(initial);
  });
});

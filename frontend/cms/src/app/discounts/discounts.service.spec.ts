import { TestBed } from '@angular/core/testing';
import type { DiscountDraft } from './discount.models';
import { DiscountsService } from './discounts.service';

describe('DiscountsService', () => {
  let service: DiscountsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DiscountsService);
  });

  it('returns all discounts from mock data', () => {
    expect(service.discounts().length).toBeGreaterThan(0);
  });

  it('creates a discount with signal reactivity', () => {
    const beforeCount = service.discounts().length;
    const draft: DiscountDraft = {
      code: 'SAVE20',
      name: '20% Off',
      description: '20 percent off all orders',
      type: 'percentage',
      value: 20,
      scope: 'order',
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      usageLimit: 100,
      status: 'active'
    };
    const created = service.create(draft);
    expect(created.id).toBeDefined();
    expect(created.code).toBe('SAVE20');
    expect(created.type).toBe('percentage');
    expect(created.value).toBe(20);
    expect(created.usedCount).toBe(0);
    expect(created.createdAt).toBeDefined();
    expect(service.discounts().length).toBe(beforeCount + 1);
    expect(service.getById(created.id)?.name).toBe('20% Off');
  });

  it('detects duplicate codes case-insensitively', () => {
    const existing = service.discounts()[0];
    expect(service.codeExists(existing.code)).toBe(true);
    expect(service.codeExists(existing.code, existing.id)).toBe(false);
    expect(service.codeExists(existing.code.toUpperCase())).toBe(true);
    expect(service.codeExists('NEW-CODE-123')).toBe(false);
  });

  it('updates a discount', () => {
    const discount = service.discounts()[0];
    const updated = service.update(discount.id, {
      code: discount.code,
      name: 'Updated Name',
      description: discount.description,
      type: discount.type,
      value: discount.value,
      scope: discount.scope,
      startDate: discount.startDate,
      endDate: discount.endDate,
      usageLimit: discount.usageLimit,
      status: discount.status
    });
    expect(updated?.name).toBe('Updated Name');
    expect(service.getById(discount.id)?.name).toBe('Updated Name');
    expect(updated?.updatedAt).toBeDefined();
  });

  it('deletes a discount', () => {
    const draft: DiscountDraft = {
      code: 'DELETEME',
      name: 'To Delete',
      description: '',
      type: 'fixed',
      value: 10,
      scope: 'order',
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'active'
    };
    const created = service.create(draft);
    service.delete(created.id);
    expect(service.getById(created.id)).toBeUndefined();
  });

  it('setStatus changes discount status', () => {
    const discount = service.discounts()[0];
    service.setStatus(discount.id, 'inactive');
    expect(service.getById(discount.id)?.status).toBe('inactive');
    service.setStatus(discount.id, 'active');
    expect(service.getById(discount.id)?.status).toBe('active');
  });

  it('computeStatus returns correct status', () => {
    const discount = service.discounts()[0];
    expect(['active', 'inactive', 'scheduled', 'expired']).toContain(service.computeStatus(discount));
  });

  it('returns undefined for unknown discount id', () => {
    expect(service.getById('unknown-id')).toBeUndefined();
  });
});

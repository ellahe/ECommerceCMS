import { TestBed } from '@angular/core/testing';
import type { CampaignDraft, CampaignDiscountReference } from './campaign.models';
import { CampaignsService } from './campaigns.service';
import { DiscountsService } from '../discounts/discounts.service';

describe('CampaignsService', () => {
  let service: CampaignsService;
  let discountsService: DiscountsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CampaignsService);
    discountsService = TestBed.inject(DiscountsService);
  });

  it('returns all campaigns from mock data', () => {
    expect(service.campaigns().length).toBeGreaterThan(0);
  });

  it('creates a campaign with signal reactivity', () => {
    const beforeCount = service.campaigns().length;
    const discount = discountsService.discounts()[0];
    const draft: CampaignDraft = {
      name: 'Summer Campaign',
      description: 'Summer sale campaign',
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'active',
      scope: 'order',
      discounts: [{ discountId: discount.id, code: discount.code, name: discount.name, type: discount.type, value: discount.value }]
    };
    const created = service.create(draft);
    expect(created.id).toBeDefined();
    expect(created.name).toBe('Summer Campaign');
    expect(created.scope).toBe('order');
    expect(created.createdAt).toBeDefined();
    expect(service.campaigns().length).toBe(beforeCount + 1);
    expect(service.getById(created.id)?.name).toBe('Summer Campaign');
  });

  it('resolves discount references when creating a campaign', () => {
    const discount = discountsService.discounts()[0];
    const draft: CampaignDraft = {
      name: 'Discount Campaign',
      description: '',
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'active',
      scope: 'order',
      discounts: [{ discountId: discount.id, code: discount.code, name: discount.name, type: discount.type, value: discount.value }]
    };
    const created = service.create(draft);
    expect(created.discounts.length).toBe(1);
    expect(created.discounts[0].discountId).toBe(discount.id);
    expect(created.discounts[0].code).toBe(discount.code);
    expect(created.discounts[0].name).toBe(discount.name);
  });

  it('update resolves discount references', () => {
    const campaign = service.campaigns()[0];
    const discount = discountsService.discounts()[0];
    const updated = service.update(campaign.id, {
      name: campaign.name,
      description: campaign.description,
      startDate: campaign.startDate,
      endDate: campaign.endDate,
      status: campaign.status,
      scope: campaign.scope,
      discounts: [{ discountId: discount.id, code: discount.code, name: discount.name, type: discount.type, value: discount.value }]
    });
    expect(updated?.discounts[0].discountId).toBe(discount.id);
    expect(updated?.updatedAt).toBeDefined();
  });

  it('deletes a campaign', () => {
    const discount = discountsService.discounts()[0];
    const draft: CampaignDraft = {
      name: 'To Delete',
      description: '',
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'active',
      scope: 'order',
      discounts: [{ discountId: discount.id, code: discount.code, name: discount.name, type: discount.type, value: discount.value }]
    };
    const created = service.create(draft);
    service.delete(created.id);
    expect(service.getById(created.id)).toBeUndefined();
  });

  it('setStatus changes campaign status', () => {
    const campaign = service.campaigns()[0];
    service.setStatus(campaign.id, 'inactive');
    expect(service.getById(campaign.id)?.status).toBe('inactive');
    service.setStatus(campaign.id, 'active');
    expect(service.getById(campaign.id)?.status).toBe('active');
  });

  it('computeStatus returns correct status', () => {
    const campaign = service.campaigns()[0];
    expect(['active', 'inactive', 'scheduled', 'expired']).toContain(service.computeStatus(campaign));
  });

  it('discountExists returns true for known discount', () => {
    const discount = discountsService.discounts()[0];
    expect(service.discountExists(discount.id)).toBe(true);
  });

  it('discountExists returns false for unknown discount', () => {
    expect(service.discountExists('unknown-id')).toBe(false);
  });

  it('returns undefined for unknown campaign id', () => {
    expect(service.getById('unknown-id')).toBeUndefined();
  });
});

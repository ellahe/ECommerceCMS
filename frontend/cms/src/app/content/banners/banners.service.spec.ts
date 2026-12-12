import { TestBed } from '@angular/core/testing';
import type { BannerDraft } from './banner.models';
import { BannersService } from './banners.service';

const draft = (overrides: Partial<BannerDraft> = {}): BannerDraft => ({
  title: 'Test Banner',
  subtitle: 'Test subtitle.',
  type: 'banner',
  imageUrl: 'https://example.com/banner.jpg',
  mobileImageUrl: 'https://example.com/banner-mobile.jpg',
  targetLink: '/collections/test',
  ctaText: 'Shop now',
  displayOrder: 20,
  status: 'inactive',
  startDate: '2026-07-01',
  endDate: '2026-07-31',
  ...overrides
});

describe('BannersService', () => {
  let service: BannersService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BannersService);
  });

  it('seeds banners and sliders with both statuses and unique display order', () => {
    const banners = service.banners();

    expect(banners).toHaveLength(13);
    expect(banners.filter(banner => banner.type === 'banner')).toHaveLength(7);
    expect(banners.filter(banner => banner.type === 'slider')).toHaveLength(6);
    expect(banners.some(banner => banner.status === 'active')).toBe(true);
    expect(banners.some(banner => banner.status === 'inactive')).toBe(true);
    expect(new Set(banners.map(banner => banner.displayOrder)).size).toBe(banners.length);
    expect(service.getById('banner-001')?.title).toBe('Summer Escape');
    expect(service.getById('missing-banner')).toBeUndefined();
  });

  it('returns the next display order from the current data', () => {
    expect(service.nextDisplayOrder()).toBe(14);

    service.create(draft({ displayOrder: 25 }));
    expect(service.nextDisplayOrder()).toBe(26);
  });

  it('creates a trimmed entry with timestamps', () => {
    const created = service.create(draft({
      title: '  Test Banner  ',
      subtitle: '  Test subtitle.  ',
      imageUrl: '  https://example.com/banner.jpg  ',
      mobileImageUrl: '  https://example.com/mobile.jpg  ',
      targetLink: '  /collections/test  ',
      ctaText: '  Shop now  '
    }));

    expect(created.id).toBeTruthy();
    expect(created.title).toBe('Test Banner');
    expect(created.subtitle).toBe('Test subtitle.');
    expect(created.imageUrl).toBe('https://example.com/banner.jpg');
    expect(created.mobileImageUrl).toBe('https://example.com/mobile.jpg');
    expect(created.targetLink).toBe('/collections/test');
    expect(created.ctaText).toBe('Shop now');
    expect(created.createdAt).toBeTruthy();
    expect(created.updatedAt).toBe(created.createdAt);
    expect(service.banners()).toHaveLength(14);
    expect(service.banners()[0].id).toBe(created.id);
  });

  it('updates an entry and preserves the created date', () => {
    const before = service.getById('banner-001')!;
    const updated = service.update('banner-001', draft({
      title: '  Summer Escape Updated  ',
      type: 'slider',
      status: 'inactive',
      startDate: undefined,
      endDate: undefined
    }));

    expect(updated?.title).toBe('Summer Escape Updated');
    expect(updated?.type).toBe('slider');
    expect(updated?.status).toBe('inactive');
    expect(updated?.startDate).toBeUndefined();
    expect(updated?.endDate).toBeUndefined();
    expect(updated?.createdAt).toBe(before.createdAt);
    expect(updated?.updatedAt).not.toBe(before.updatedAt);
    expect(service.update('missing-banner', draft())).toBeUndefined();
  });

  it('deletes an entry and reports unknown ids', () => {
    expect(service.delete('slider-006')).toBe(true);
    expect(service.getById('slider-006')).toBeUndefined();
    expect(service.delete('slider-006')).toBe(false);
    expect(service.banners()).toHaveLength(12);
  });

  it('activates and deactivates an entry', () => {
    const deactivated = service.setStatus('banner-001', 'inactive');
    expect(deactivated?.status).toBe('inactive');
    expect(service.getById('banner-001')?.status).toBe('inactive');

    const activated = service.setStatus('banner-001', 'active');
    expect(activated?.status).toBe('active');
    expect(service.setStatus('missing-banner', 'active')).toBeUndefined();
  });
});

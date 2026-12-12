import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter, Router } from '@angular/router';
import { NotificationService } from '../../access-control/services/notification.service';
import { PermissionService } from '../../access-control/services/permission.service';
import { BannerFormPage } from './banner-form-page';
import { BannersListPage } from './banners-list-page';
import { BannersService } from './banners.service';

interface BannerFormInternals {
  form: {
    controls: Record<string, {
      setValue: (value: unknown) => void;
      hasError: (error: string) => boolean;
      disabled: boolean;
      value: unknown;
    }>;
    invalid: boolean;
    hasError: (error: string) => boolean;
    getRawValue: () => Record<string, unknown>;
  };
  isEditing: boolean;
  bannerId: string | null;
  previewUrl: () => string;
  saveBanner: () => void;
}

const createPage = async (id: string | null = null, user?: string) => {
  await TestBed.configureTestingModule({
    imports: [BannerFormPage],
    providers: [
      provideRouter([{ path: 'content/banners', component: BannersListPage }]),
      { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => id } } } }
    ]
  }).compileComponents();
  if (user) {
    TestBed.inject(PermissionService).setMockUser(user);
  }
  const fixture = TestBed.createComponent(BannerFormPage);
  fixture.detectChanges();
  return fixture;
};

const internals = (fixture: Awaited<ReturnType<typeof createPage>>) =>
  fixture.componentInstance as unknown as BannerFormInternals;

const fillRequired = (page: BannerFormInternals, overrides: Record<string, unknown> = {}) => {
  const values: Record<string, unknown> = {
    title: 'Test Banner',
    imageUrl: 'https://example.com/banner.jpg',
    ...overrides
  };
  for (const [name, value] of Object.entries(values)) {
    page.form.controls[name].setValue(value);
  }
};

describe('BannerFormPage', () => {
  beforeEach(() => TestBed.resetTestingModule());

  it('starts with required title, image, and order values in create mode', async () => {
    const fixture = await createPage();
    const page = internals(fixture);

    expect(page.isEditing).toBe(false);
    expect(page.bannerId).toBeNull();
    expect(page.form.invalid).toBe(true);
    expect(page.form.controls['title'].hasError('required')).toBe(true);
    expect(page.form.controls['imageUrl'].hasError('required')).toBe(true);
    expect(page.form.controls['displayOrder'].hasError('required')).toBe(false);
    expect(page.form.controls['displayOrder'].value).toBe(14);
    expect(page.form.controls['type'].value).toBe('banner');
    expect(page.form.controls['status'].value).toBe('active');
  });

  it('validates image URLs, target links, and shows a preview', async () => {
    const fixture = await createPage();
    const page = internals(fixture);

    fillRequired(page, { imageUrl: 'not-a-url' });
    expect(page.form.controls['imageUrl'].hasError('imageUrl')).toBe(true);
    expect(page.previewUrl()).toBe('');

    fillRequired(page, { imageUrl: 'https://example.com/valid.jpg' });
    expect(page.form.controls['imageUrl'].hasError('imageUrl')).toBe(false);
    expect(page.previewUrl()).toBe('https://example.com/valid.jpg');

    fillRequired(page, { mobileImageUrl: 'ftp://example.com/mobile.jpg' });
    expect(page.form.controls['mobileImageUrl'].hasError('imageUrl')).toBe(true);

    fillRequired(page, { targetLink: 'javascript:alert(1)' });
    expect(page.form.controls['targetLink'].hasError('targetLink')).toBe(true);

    page.form.controls['targetLink'].setValue('/collections/summer');
    expect(page.form.controls['targetLink'].hasError('targetLink')).toBe(false);

    page.form.controls['targetLink'].setValue('https://example.com/landing');
    expect(page.form.controls['targetLink'].hasError('targetLink')).toBe(false);
  });

  it('rejects an end date before the start date', async () => {
    const fixture = await createPage();
    const page = internals(fixture);

    fillRequired(page);
    page.form.controls['startDate'].setValue('2026-08-01');
    page.form.controls['endDate'].setValue('2026-07-01');

    expect(page.form.hasError('dateRange')).toBe(true);
    expect(page.form.invalid).toBe(true);

    page.form.controls['endDate'].setValue('2026-08-01');
    expect(page.form.hasError('dateRange')).toBe(false);
  });

  it('creates a trimmed entry and navigates back to the list', async () => {
    const fixture = await createPage();
    const service = TestBed.inject(BannersService);
    const notifications = TestBed.inject(NotificationService);
    const initialCount = service.banners().length;
    const page = internals(fixture);

    fillRequired(page, {
      title: '  Test Banner  ',
      subtitle: '  Test subtitle.  ',
      type: 'slider',
      imageUrl: '  https://example.com/banner.jpg  ',
      mobileImageUrl: '  https://example.com/mobile.jpg  ',
      targetLink: '  /collections/test  ',
      ctaText: '  Shop now  ',
      displayOrder: 21,
      status: 'inactive',
      startDate: '2026-07-01',
      endDate: '2026-07-31'
    });

    page.saveBanner();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(service.banners()).toHaveLength(initialCount + 1);
    const created = service.banners().find(banner => banner.title === 'Test Banner');
    expect(created).toBeDefined();
    expect(created?.subtitle).toBe('Test subtitle.');
    expect(created?.type).toBe('slider');
    expect(created?.imageUrl).toBe('https://example.com/banner.jpg');
    expect(created?.mobileImageUrl).toBe('https://example.com/mobile.jpg');
    expect(created?.targetLink).toBe('/collections/test');
    expect(created?.ctaText).toBe('Shop now');
    expect(created?.displayOrder).toBe(21);
    expect(created?.status).toBe('inactive');
    expect(created?.startDate).toBe('2026-07-01');
    expect(created?.endDate).toBe('2026-07-31');
    expect(created?.createdAt).toBeTruthy();
    expect(notifications.current()?.message).toBe('Entry created locally.');
    expect(TestBed.inject(Router).url).toBe('/content/banners');
  });

  it('pre-populates the form when editing an existing entry', async () => {
    const fixture = await createPage('banner-001');
    const service = TestBed.inject(BannersService);
    const existing = service.getById('banner-001')!;
    const page = internals(fixture);

    expect(page.isEditing).toBe(true);
    expect(page.form.controls['title'].value).toBe(existing.title);
    expect(page.form.controls['subtitle'].value).toBe(existing.subtitle);
    expect(page.form.controls['type'].value).toBe(existing.type);
    expect(page.form.controls['imageUrl'].value).toBe(existing.imageUrl);
    expect(page.form.controls['mobileImageUrl'].value).toBe(existing.mobileImageUrl);
    expect(page.form.controls['targetLink'].value).toBe(existing.targetLink);
    expect(page.form.controls['ctaText'].value).toBe(existing.ctaText);
    expect(page.form.controls['displayOrder'].value).toBe(existing.displayOrder);
    expect(page.form.controls['status'].value).toBe(existing.status);
    expect(page.form.controls['startDate'].value).toBe(existing.startDate);
    expect(page.form.controls['endDate'].value).toBe(existing.endDate);
  });

  it('updates an entry, keeps the created date, and can clear the schedule', async () => {
    const fixture = await createPage('banner-001');
    const service = TestBed.inject(BannersService);
    const notifications = TestBed.inject(NotificationService);
    const createdAt = service.getById('banner-001')!.createdAt;
    const page = internals(fixture);

    page.form.controls['title'].setValue('Summer Escape Updated');
    page.form.controls['type'].setValue('slider');
    page.form.controls['status'].setValue('inactive');
    page.form.controls['startDate'].setValue('');
    page.form.controls['endDate'].setValue('');

    page.saveBanner();
    fixture.detectChanges();
    await fixture.whenStable();

    const updated = service.getById('banner-001');
    expect(updated?.title).toBe('Summer Escape Updated');
    expect(updated?.type).toBe('slider');
    expect(updated?.status).toBe('inactive');
    expect(updated?.startDate).toBeUndefined();
    expect(updated?.endDate).toBeUndefined();
    expect(updated?.createdAt).toBe(createdAt);
    expect(notifications.current()?.message).toBe('Entry updated locally.');
    expect(TestBed.inject(Router).url).toBe('/content/banners');
  });

  it('keeps new entries inactive for users without Content.Publish', async () => {
    const fixture = await createPage(null, 'user-002');
    const service = TestBed.inject(BannersService);
    const page = internals(fixture);

    expect(page.form.controls['status'].disabled).toBe(true);

    fillRequired(page, { title: 'Draft Banner', status: 'active' });
    page.saveBanner();
    fixture.detectChanges();
    await fixture.whenStable();

    const created = service.banners().find(banner => banner.title === 'Draft Banner');
    expect(created?.status).toBe('inactive');
  });

  it('redirects to the banners list when editing an unknown entry', async () => {
    const fixture = await createPage('missing-banner');
    await fixture.whenStable();

    expect(TestBed.inject(Router).url).toBe('/content/banners');
  });
});

import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AdminLanguageService } from '../../admin-language.service';
import { NotificationService } from '../../access-control/services/notification.service';
import { PermissionService } from '../../access-control/services/permission.service';
import type { Banner, BannerStatusFilter, BannerTypeFilter } from './banner.models';
import { BannersListPage } from './banners-list-page';
import { BannersService } from './banners.service';

interface BannersListInternals {
  banners: () => Banner[];
  filteredBanners: () => Banner[];
  visibleBanners: () => Banner[];
  searchTerm: { (): string; set: (value: string) => void };
  typeFilter: { (): BannerTypeFilter; set: (value: BannerTypeFilter) => void };
  statusFilter: { (): BannerStatusFilter; set: (value: BannerStatusFilter) => void };
  page: { (): number; set: (value: number) => void };
  totalPages: () => number;
  clearFilters: () => void;
  goToPage: (page: number) => void;
  toggleStatus: (banner: Banner) => void;
  confirmDeleteBanner: (banner: Banner) => void;
  deleteBanner: () => void;
  pendingDelete: () => Banner | null;
}

const createPage = async () => {
  await TestBed.configureTestingModule({
    imports: [BannersListPage],
    providers: [provideRouter([])]
  }).compileComponents();
  const fixture = TestBed.createComponent(BannersListPage);
  fixture.detectChanges();
  return fixture;
};

const internals = (fixture: Awaited<ReturnType<typeof createPage>>) =>
  fixture.componentInstance as unknown as BannersListInternals;

describe('BannersListPage', () => {
  beforeEach(() => TestBed.resetTestingModule());

  it('renders the first page of banners and sliders', async () => {
    const fixture = await createPage();
    const service = TestBed.inject(BannersService);
    const page = internals(fixture);
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelectorAll('tbody tr')).toHaveLength(10);
    expect(page.banners()).toHaveLength(service.banners().length);
    expect(page.banners).toBe(service.banners);
    expect(page.totalPages()).toBe(2);
    expect(compiled.querySelector('.banner-cell strong')?.textContent).toContain('Summer Escape');
    expect(compiled.querySelector('.type-badge')?.textContent).toContain('Banner');
    expect(compiled.querySelector('.status-badge')?.textContent).toContain('Active');
    const thumbnails = Array.from(compiled.querySelectorAll<HTMLImageElement>('.thumb'));
    expect(thumbnails).toHaveLength(10);
    expect(thumbnails[0].getAttribute('src')).toBe('https://placehold.co/1200x500/1f4e5f/ffffff/png?text=Summer+Escape');
    expect(thumbnails.map(image => image.getAttribute('src'))).toContain('https://placehold.co/1200x500/4b6b8a/ffffff/png?text=Spring+Lookbook');
    expect(thumbnails.every(image => image.getAttribute('src')?.startsWith('https://'))).toBe(true);
    expect(compiled.querySelector('.pagination-bar')?.textContent).toContain('of 13');
  });

  it('seeds banners and sliders with reachable image URLs instead of reserved placeholder hosts', async () => {
    await createPage();
    const banners = TestBed.inject(BannersService).banners();

    expect(banners.some(banner => banner.type === 'banner')).toBe(true);
    expect(banners.some(banner => banner.type === 'slider')).toBe(true);

    for (const banner of banners) {
      const desktopUrl = new URL(banner.imageUrl);
      const mobileUrl = new URL(banner.mobileImageUrl);
      expect(desktopUrl.protocol).toBe('https:');
      expect(mobileUrl.protocol).toBe('https:');
      expect(desktopUrl.hostname.endsWith('example.com')).toBe(false);
      expect(mobileUrl.hostname.endsWith('example.com')).toBe(false);
      expect(desktopUrl.href).not.toBe(mobileUrl.href);
    }
  });

  it('replaces a failed thumbnail with the empty-image placeholder', async () => {
    const fixture = await createPage();
    const compiled = fixture.nativeElement as HTMLElement;
    const firstCell = compiled.querySelector<HTMLElement>('tbody tr .thumb-cell')!;
    const thumbnail = firstCell.querySelector<HTMLImageElement>('.thumb');

    expect(thumbnail).toBeTruthy();
    expect(firstCell.querySelector('.thumb-empty')).toBeNull();

    thumbnail!.dispatchEvent(new Event('error'));
    fixture.detectChanges();

    expect(firstCell.querySelector('img.thumb')).toBeNull();
    expect(firstCell.querySelector('.thumb-empty')).toBeTruthy();
  });

  it('searches by title and subtitle case-insensitively and resets to page 1', async () => {
    const fixture = await createPage();
    const page = internals(fixture);
    const compiled = fixture.nativeElement as HTMLElement;
    const searchInput = compiled.querySelector('input[type="search"]') as HTMLInputElement;

    page.page.set(2);
    fixture.detectChanges();

    const search = (value: string) => {
      searchInput.value = value;
      searchInput.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    };

    search('SUMMER ESCAPE');
    expect(page.filteredBanners().map(banner => banner.id)).toEqual(['banner-001']);
    expect(page.page()).toBe(1);

    search('free shipping');
    expect(page.filteredBanners().map(banner => banner.id)).toEqual(['banner-002']);

    search('WARM-WEATHER');
    expect(page.filteredBanners().map(banner => banner.id)).toEqual(['banner-001']);

    search('missing entry');
    expect(page.filteredBanners()).toHaveLength(0);
    expect(compiled.querySelector('.empty-state')).toBeTruthy();
  });

  it('combines search, type, and status filters and resets to page 1', async () => {
    const fixture = await createPage();
    const page = internals(fixture);
    const compiled = fixture.nativeElement as HTMLElement;
    const searchInput = compiled.querySelector('input[type="search"]') as HTMLInputElement;
    const [typeSelect, statusSelect] = Array.from(compiled.querySelectorAll<HTMLSelectElement>('.filter-field select'));

    page.page.set(2);
    fixture.detectChanges();

    searchInput.value = 'sale';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(page.filteredBanners().map(banner => banner.id)).toEqual(['slider-004']);

    statusSelect.value = 'active';
    statusSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(page.page()).toBe(1);
    expect(page.statusFilter()).toBe('active');
    expect(page.filteredBanners()).toHaveLength(0);

    statusSelect.value = 'inactive';
    statusSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(page.filteredBanners().map(banner => banner.id)).toEqual(['slider-004']);

    typeSelect.value = 'banner';
    typeSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(page.page()).toBe(1);
    expect(page.filteredBanners()).toHaveLength(0);

    typeSelect.value = 'slider';
    typeSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(page.filteredBanners().map(banner => banner.id)).toEqual(['slider-004']);
    expect(compiled.querySelectorAll('tbody tr')).toHaveLength(1);
  });

  it('pages through results and respects pagination boundaries', async () => {
    const fixture = await createPage();
    const page = internals(fixture);
    const compiled = fixture.nativeElement as HTMLElement;

    page.goToPage(0);
    expect(page.page()).toBe(1);

    page.goToPage(2);
    fixture.detectChanges();
    expect(page.visibleBanners().map(banner => banner.id)).toEqual(['slider-004', 'slider-005', 'slider-006']);
    expect(compiled.querySelectorAll('tbody tr')).toHaveLength(3);
    expect(compiled.querySelector('.pagination-bar')?.textContent).toContain('Page 2 / 2');

    page.goToPage(99);
    expect(page.page()).toBe(2);
  });

  it('moves to the last valid page when filtering reduces the result count', async () => {
    const fixture = await createPage();
    const page = internals(fixture);

    page.page.set(2);
    fixture.detectChanges();
    expect(page.page()).toBe(2);

    page.typeFilter.set('slider');
    fixture.detectChanges();

    expect(page.filteredBanners()).toHaveLength(6);
    expect(page.totalPages()).toBe(1);
    expect(page.page()).toBe(1);
  });

  it('clears search, type, and status filters', async () => {
    const fixture = await createPage();
    const page = internals(fixture);

    page.searchTerm.set('sale');
    page.typeFilter.set('slider');
    page.statusFilter.set('inactive');
    fixture.detectChanges();

    page.clearFilters();
    fixture.detectChanges();

    expect(page.searchTerm()).toBe('');
    expect(page.typeFilter()).toBe('all');
    expect(page.statusFilter()).toBe('all');
    expect(page.page()).toBe(1);
    expect(page.filteredBanners()).toHaveLength(13);
  });

  it('deletes the last item on the current page and falls back to the first page', async () => {
    const fixture = await createPage();
    const service = TestBed.inject(BannersService);
    const notifications = TestBed.inject(NotificationService);
    const page = internals(fixture);

    page.goToPage(2);
    fixture.detectChanges();

    for (let index = 0; index < 3; index++) {
      const last = page.visibleBanners()[0];
      page.confirmDeleteBanner(last);
      expect(page.pendingDelete()?.id).toBe(last.id);
      page.deleteBanner();
      fixture.detectChanges();
      expect(service.getById(last.id)).toBeUndefined();
      expect(page.pendingDelete()).toBeNull();
    }

    expect(service.banners()).toHaveLength(10);
    expect(page.totalPages()).toBe(1);
    expect(page.page()).toBe(1);
    expect(fixture.nativeElement.querySelectorAll('tbody tr')).toHaveLength(10);
    expect(notifications.current()?.message).toBe('Entry deleted.');
  });

  it('activates and deactivates an entry', async () => {
    const fixture = await createPage();
    const service = TestBed.inject(BannersService);
    const notifications = TestBed.inject(NotificationService);
    const page = internals(fixture);

    page.toggleStatus(service.getById('banner-001')!);
    fixture.detectChanges();

    expect(service.getById('banner-001')?.status).toBe('inactive');
    expect(notifications.current()?.message).toBe('Entry deactivated.');

    page.toggleStatus(service.getById('banner-001')!);
    fixture.detectChanges();

    expect(service.getById('banner-001')?.status).toBe('active');
    expect(notifications.current()?.message).toBe('Entry activated.');
  });

  it('hides create, activate, edit, and delete actions without content management permissions', async () => {
    const fixture = await createPage();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('.primary-action')).toBeTruthy();
    expect(compiled.querySelector('.status-action')).toBeTruthy();
    expect(compiled.querySelector('.edit-action')).toBeTruthy();
    expect(compiled.querySelector('.delete-action')).toBeTruthy();

    TestBed.inject(PermissionService).setMockUser('user-002');
    fixture.detectChanges();

    expect(compiled.querySelector('.primary-action')).toBeNull();
    expect(compiled.querySelector('.status-action')).toBeNull();
    expect(compiled.querySelector('.edit-action')).toBeNull();
    expect(compiled.querySelector('.delete-action')).toBeNull();
    expect(compiled.querySelectorAll('tbody tr')).toHaveLength(10);
  });

  it('switches page copy and direction for English, Persian, German, and Arabic', async () => {
    const fixture = await createPage();
    const i18n = TestBed.inject(AdminLanguageService);
    const compiled = fixture.nativeElement as HTMLElement;

    const cases = [
      { language: 'en', direction: 'ltr', title: 'Banners & Sliders' },
      { language: 'fa', direction: 'rtl', title: 'بنرها و اسلایدرها' },
      { language: 'de', direction: 'ltr', title: 'Banner & Slider' },
      { language: 'ar', direction: 'rtl', title: 'اللافتات والشرائح' }
    ] as const;

    for (const testCase of cases) {
      i18n.language.set(testCase.language);
      fixture.detectChanges();

      expect(compiled.querySelector('main')?.getAttribute('dir')).toBe(testCase.direction);
      expect(compiled.querySelector('h1')?.textContent).toContain(testCase.title);
    }
  });
});

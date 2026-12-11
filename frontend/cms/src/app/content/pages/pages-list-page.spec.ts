import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AdminLanguageService } from '../../admin-language.service';
import { NotificationService } from '../../access-control/services/notification.service';
import { PermissionService } from '../../access-control/services/permission.service';
import type { CmsPage, PageStatusFilter } from './page.models';
import { PagesListPage } from './pages-list-page';
import { PagesService } from './pages.service';

interface PagesListInternals {
  pages: () => CmsPage[];
  filteredPages: () => CmsPage[];
  visiblePages: () => CmsPage[];
  searchTerm: { (): string; set: (value: string) => void };
  statusFilter: { (): PageStatusFilter; set: (value: PageStatusFilter) => void };
  page: { (): number; set: (value: number) => void };
  totalPages: () => number;
  clearFilters: () => void;
  goToPage: (page: number) => void;
  toggleStatus: (page: CmsPage) => void;
  confirmDeletePage: (page: CmsPage) => void;
  deletePage: () => void;
  pendingDelete: () => CmsPage | null;
}

const createPage = async () => {
  await TestBed.configureTestingModule({
    imports: [PagesListPage],
    providers: [provideRouter([])]
  }).compileComponents();
  const fixture = TestBed.createComponent(PagesListPage);
  fixture.detectChanges();
  return fixture;
};

const internals = (fixture: Awaited<ReturnType<typeof createPage>>) =>
  fixture.componentInstance as unknown as PagesListInternals;

describe('PagesListPage', () => {
  beforeEach(() => TestBed.resetTestingModule());

  it('renders the first page of pages from PagesService', async () => {
    const fixture = await createPage();
    const service = TestBed.inject(PagesService);
    const page = internals(fixture);
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelectorAll('tbody tr')).toHaveLength(10);
    expect(page.pages()).toHaveLength(service.pages().length);
    expect(page.pages).toBe(service.pages);
    expect(page.totalPages()).toBe(2);
    expect(compiled.querySelector('.page-cell strong')?.textContent).toContain('About Us');
    expect(compiled.querySelector('.slug-cell')?.textContent).toContain('/about-us');
    expect(compiled.querySelector('.status-badge')?.textContent).toContain('Published');
    expect(compiled.querySelector('.pagination-bar')?.textContent).toContain('of 12');
  });

  it('searches by title and slug case-insensitively and resets to page 1', async () => {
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

    search('privacy');
    expect(page.filteredPages().map(entry => entry.id)).toEqual(['page-004']);
    expect(page.page()).toBe(1);

    search('SIZE-GUIDE');
    expect(page.filteredPages().map(entry => entry.id)).toEqual(['page-010']);

    search('OUR STORY');
    expect(page.filteredPages().map(entry => entry.id)).toEqual(['page-007']);

    search('missing page');
    expect(page.filteredPages()).toHaveLength(0);
    expect(compiled.querySelector('.empty-state')).toBeTruthy();
  });

  it('combines search and status filters and resets to page 1 on status change', async () => {
    const fixture = await createPage();
    const page = internals(fixture);
    const compiled = fixture.nativeElement as HTMLElement;
    const searchInput = compiled.querySelector('input[type="search"]') as HTMLInputElement;
    const statusSelect = compiled.querySelector('select') as HTMLSelectElement;

    page.page.set(2);
    fixture.detectChanges();

    searchInput.value = 'story';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(page.filteredPages().map(entry => entry.id)).toEqual(['page-007']);

    statusSelect.value = 'published';
    statusSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(page.page()).toBe(1);
    expect(page.statusFilter()).toBe('published');
    expect(page.filteredPages()).toHaveLength(0);

    statusSelect.value = 'draft';
    statusSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(page.filteredPages().map(entry => entry.id)).toEqual(['page-007']);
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
    expect(page.visiblePages().map(entry => entry.id)).toEqual(['page-011', 'page-012']);
    expect(compiled.querySelectorAll('tbody tr')).toHaveLength(2);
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

    page.statusFilter.set('draft');
    fixture.detectChanges();

    expect(page.filteredPages()).toHaveLength(5);
    expect(page.totalPages()).toBe(1);
    expect(page.page()).toBe(1);
  });

  it('clears search and status filters', async () => {
    const fixture = await createPage();
    const page = internals(fixture);

    page.searchTerm.set('careers');
    page.statusFilter.set('published');
    page.page.set(2);
    fixture.detectChanges();

    page.clearFilters();
    fixture.detectChanges();

    expect(page.searchTerm()).toBe('');
    expect(page.statusFilter()).toBe('all');
    expect(page.page()).toBe(1);
    expect(page.filteredPages()).toHaveLength(12);
  });

  it('deletes the last item on the current page and falls back to the previous page', async () => {
    const fixture = await createPage();
    const service = TestBed.inject(PagesService);
    const notifications = TestBed.inject(NotificationService);
    const page = internals(fixture);

    page.goToPage(2);
    fixture.detectChanges();

    const first = page.visiblePages()[0];
    page.confirmDeletePage(first);
    expect(page.pendingDelete()?.id).toBe(first.id);
    page.deletePage();
    fixture.detectChanges();

    expect(service.getById(first.id)).toBeUndefined();
    expect(page.pendingDelete()).toBeNull();
    expect(page.page()).toBe(2);
    expect(page.totalPages()).toBe(2);

    const last = page.visiblePages()[0];
    page.confirmDeletePage(last);
    page.deletePage();
    fixture.detectChanges();

    expect(service.getById(last.id)).toBeUndefined();
    expect(page.totalPages()).toBe(1);
    expect(page.page()).toBe(1);
    expect(fixture.nativeElement.querySelectorAll('tbody tr')).toHaveLength(10);
    expect(notifications.current()?.message).toBe('Page deleted.');
  });

  it('publishes and unpublishes a page', async () => {
    const fixture = await createPage();
    const service = TestBed.inject(PagesService);
    const notifications = TestBed.inject(NotificationService);
    const page = internals(fixture);

    page.toggleStatus(service.getById('page-007')!);
    fixture.detectChanges();

    expect(service.getById('page-007')?.status).toBe('published');
    expect(notifications.current()?.message).toBe('Page published.');

    page.toggleStatus(service.getById('page-007')!);
    fixture.detectChanges();

    expect(service.getById('page-007')?.status).toBe('draft');
    expect(notifications.current()?.message).toBe('Page moved to draft.');
  });

  it('hides create, edit, publish, and delete actions without content management permissions', async () => {
    const fixture = await createPage();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('.primary-action')).toBeTruthy();
    expect(compiled.querySelector('.publish-action')).toBeTruthy();
    expect(compiled.querySelector('.edit-action')).toBeTruthy();
    expect(compiled.querySelector('.delete-action')).toBeTruthy();

    TestBed.inject(PermissionService).setMockUser('user-002');
    fixture.detectChanges();

    expect(compiled.querySelector('.primary-action')).toBeNull();
    expect(compiled.querySelector('.publish-action')).toBeNull();
    expect(compiled.querySelector('.edit-action')).toBeNull();
    expect(compiled.querySelector('.delete-action')).toBeNull();
    expect(compiled.querySelectorAll('tbody tr')).toHaveLength(10);
  });

  it('switches page copy and direction for English, Persian, German, and Arabic', async () => {
    const fixture = await createPage();
    const i18n = TestBed.inject(AdminLanguageService);
    const compiled = fixture.nativeElement as HTMLElement;

    const cases = [
      { language: 'en', direction: 'ltr', title: 'Pages' },
      { language: 'fa', direction: 'rtl', title: 'صفحات' },
      { language: 'de', direction: 'ltr', title: 'Seiten' },
      { language: 'ar', direction: 'rtl', title: 'الصفحات' }
    ] as const;

    for (const testCase of cases) {
      i18n.language.set(testCase.language);
      fixture.detectChanges();

      expect(compiled.querySelector('main')?.getAttribute('dir')).toBe(testCase.direction);
      expect(compiled.querySelector('h1')?.textContent).toContain(testCase.title);
    }
  });
});

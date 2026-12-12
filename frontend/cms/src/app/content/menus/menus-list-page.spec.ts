import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AdminLanguageService } from '../../admin-language.service';
import { NotificationService } from '../../access-control/services/notification.service';
import { PermissionService } from '../../access-control/services/permission.service';
import type { Menu, MenuStatusFilter } from './menu.models';
import { MenusListPage } from './menus-list-page';
import { MenusService } from './menus.service';

interface MenusListInternals {
  menus: () => Menu[];
  filteredMenus: () => Menu[];
  visibleMenus: () => Menu[];
  detailItems: () => Array<{ id: string; label: string; depth: number }>;
  searchTerm: { (): string; set: (value: string) => void };
  statusFilter: { (): MenuStatusFilter; set: (value: MenuStatusFilter) => void };
  page: { (): number; set: (value: number) => void };
  totalPages: () => number;
  selectedMenu: { (): Menu | null; set: (value: Menu | null) => void };
  clearFilters: () => void;
  goToPage: (page: number) => void;
  toggleStatus: (menu: Menu) => void;
  confirmDeleteMenu: (menu: Menu) => void;
  deleteMenu: () => void;
  pendingDelete: () => Menu | null;
}

const createPage = async () => {
  await TestBed.configureTestingModule({
    imports: [MenusListPage],
    providers: [provideRouter([])]
  }).compileComponents();
  const fixture = TestBed.createComponent(MenusListPage);
  fixture.detectChanges();
  return fixture;
};

const internals = (fixture: Awaited<ReturnType<typeof createPage>>) =>
  fixture.componentInstance as unknown as MenusListInternals;

describe('MenusListPage', () => {
  beforeEach(() => TestBed.resetTestingModule());

  it('renders the first page of menus', async () => {
    const fixture = await createPage();
    const service = TestBed.inject(MenusService);
    const page = internals(fixture);
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelectorAll('tbody tr')).toHaveLength(10);
    expect(page.menus()).toHaveLength(service.menus().length);
    expect(page.menus).toBe(service.menus);
    expect(page.totalPages()).toBe(2);
    expect(compiled.querySelector('.menu-title')?.textContent).toContain('Main Navigation');
    expect(compiled.querySelector('.location-badge')?.textContent).toContain('Header');
    expect(compiled.querySelector('.status-badge')?.textContent).toContain('Active');
    expect(compiled.querySelector('.pagination-bar')?.textContent).toContain('of 12');
  });

  it('searches by name and description case-insensitively and resets to page 1', async () => {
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

    search('MAIN NAVIGATION');
    expect(page.filteredMenus().map(menu => menu.id)).toEqual(['menu-001']);
    expect(page.page()).toBe(1);

    search('seasonal promotions');
    expect(page.filteredMenus().map(menu => menu.id)).toEqual(['menu-011']);

    search('missing menu');
    expect(page.filteredMenus()).toHaveLength(0);
    expect(compiled.querySelector('.empty-state')).toBeTruthy();
  });

  it('filters by status, combines filters, and resets to page 1', async () => {
    const fixture = await createPage();
    const page = internals(fixture);
    const compiled = fixture.nativeElement as HTMLElement;
    const searchInput = compiled.querySelector('input[type="search"]') as HTMLInputElement;
    const statusSelect = compiled.querySelector('.filter-field select') as HTMLSelectElement;

    page.page.set(2);
    fixture.detectChanges();

    statusSelect.value = 'inactive';
    statusSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(page.page()).toBe(1);
    expect(page.statusFilter()).toBe('inactive');
    expect(page.filteredMenus()).toHaveLength(4);

    searchInput.value = 'support';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(page.filteredMenus().map(menu => menu.id)).toEqual(['menu-010']);

    statusSelect.value = 'active';
    statusSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(page.filteredMenus().map(menu => menu.id)).toEqual(['menu-002', 'menu-005']);
    expect(compiled.querySelector('.empty-state')).toBeNull();
  });

  it('pages through results and respects pagination boundaries', async () => {
    const fixture = await createPage();
    const page = internals(fixture);
    const compiled = fixture.nativeElement as HTMLElement;

    page.goToPage(0);
    expect(page.page()).toBe(1);

    page.goToPage(2);
    fixture.detectChanges();
    expect(page.visibleMenus().map(menu => menu.id)).toEqual(['menu-011', 'menu-012']);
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

    page.statusFilter.set('inactive');
    fixture.detectChanges();

    expect(page.filteredMenus()).toHaveLength(4);
    expect(page.totalPages()).toBe(1);
    expect(page.page()).toBe(1);
  });

  it('clears search and status filters', async () => {
    const fixture = await createPage();
    const page = internals(fixture);

    page.searchTerm.set('support');
    page.statusFilter.set('inactive');
    fixture.detectChanges();

    page.clearFilters();
    fixture.detectChanges();

    expect(page.searchTerm()).toBe('');
    expect(page.statusFilter()).toBe('all');
    expect(page.page()).toBe(1);
    expect(page.filteredMenus()).toHaveLength(12);
  });

  it('deletes the last items on the current page and falls back to the first page', async () => {
    const fixture = await createPage();
    const service = TestBed.inject(MenusService);
    const notifications = TestBed.inject(NotificationService);
    const page = internals(fixture);

    page.goToPage(2);
    fixture.detectChanges();

    for (const menu of ['menu-011', 'menu-012']) {
      const target = service.getById(menu)!;
      page.confirmDeleteMenu(target);
      expect(page.pendingDelete()?.id).toBe(menu);
      page.deleteMenu();
      fixture.detectChanges();
      expect(service.getById(menu)).toBeUndefined();
      expect(page.pendingDelete()).toBeNull();
    }

    expect(service.menus()).toHaveLength(10);
    expect(page.totalPages()).toBe(1);
    expect(page.page()).toBe(1);
    expect(fixture.nativeElement.querySelectorAll('tbody tr')).toHaveLength(10);
    expect(notifications.current()?.message).toBe('Menu deleted.');
  });

  it('activates and deactivates a menu', async () => {
    const fixture = await createPage();
    const service = TestBed.inject(MenusService);
    const notifications = TestBed.inject(NotificationService);
    const page = internals(fixture);

    page.toggleStatus(service.getById('menu-001')!);
    fixture.detectChanges();

    expect(service.getById('menu-001')?.status).toBe('inactive');
    expect(notifications.current()?.message).toBe('Menu deactivated.');

    page.toggleStatus(service.getById('menu-001')!);
    fixture.detectChanges();

    expect(service.getById('menu-001')?.status).toBe('active');
    expect(notifications.current()?.message).toBe('Menu activated.');
  });

  it('shows a nested structure preview for the selected menu', async () => {
    const fixture = await createPage();
    const page = internals(fixture);
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('.menu-dialog')).toBeNull();

    (compiled.querySelector('.menu-title') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(page.selectedMenu()?.id).toBe('menu-001');
    expect(compiled.querySelector('.menu-dialog')).toBeTruthy();
    expect(compiled.querySelectorAll('.structure-row')).toHaveLength(8);
    expect(page.detailItems().map(item => [item.label, item.depth])).toContainEqual(['New Arrivals', 2]);
    expect(compiled.querySelector('.menu-dialog')?.textContent).toContain('New Arrivals');

    (compiled.querySelector('.menu-dialog .cms-icon-action') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(compiled.querySelector('.menu-dialog')).toBeNull();

    page.selectedMenu.set(TestBed.inject(MenusService).getById('menu-003')!);
    fixture.detectChanges();
    expect(compiled.querySelectorAll('.structure-row')).toHaveLength(6);
  });

  it('hides create, activate, edit, and delete actions without content management permissions', async () => {
    const fixture = await createPage();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('.primary-action')).toBeTruthy();
    expect(compiled.querySelector('.status-action')).toBeTruthy();
    expect(compiled.querySelector('.edit-action')).toBeTruthy();
    expect(compiled.querySelector('.delete-action')).toBeTruthy();
    expect(compiled.querySelector('.view-action')).toBeTruthy();

    TestBed.inject(PermissionService).setMockUser('user-002');
    fixture.detectChanges();

    expect(compiled.querySelector('.primary-action')).toBeNull();
    expect(compiled.querySelector('.status-action')).toBeNull();
    expect(compiled.querySelector('.edit-action')).toBeNull();
    expect(compiled.querySelector('.delete-action')).toBeNull();
    expect(compiled.querySelector('.view-action')).toBeTruthy();
    expect(compiled.querySelectorAll('tbody tr')).toHaveLength(10);
  });

  it('switches page copy and direction for English, Persian, German, and Arabic', async () => {
    const fixture = await createPage();
    const i18n = TestBed.inject(AdminLanguageService);
    const compiled = fixture.nativeElement as HTMLElement;

    const cases = [
      { language: 'en', direction: 'ltr', title: 'Website Menus' },
      { language: 'fa', direction: 'rtl', title: 'منوهای وب‌سایت' },
      { language: 'de', direction: 'ltr', title: 'Website-Menüs' },
      { language: 'ar', direction: 'rtl', title: 'قوائم الموقع' }
    ] as const;

    for (const testCase of cases) {
      i18n.language.set(testCase.language);
      fixture.detectChanges();

      expect(compiled.querySelector('main')?.getAttribute('dir')).toBe(testCase.direction);
      expect(compiled.querySelector('h1')?.textContent).toContain(testCase.title);
    }
  });
});

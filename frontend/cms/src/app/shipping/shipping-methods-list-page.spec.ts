import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AdminLanguageService } from '../admin-language.service';
import { NotificationService } from '../access-control/services/notification.service';
import { PermissionService } from '../access-control/services/permission.service';
import type { ShippingMethod, ShippingMethodStatusFilter } from './shipping-method.models';
import { ShippingMethodsListPage } from './shipping-methods-list-page';
import { ShippingMethodsService } from './shipping-methods.service';

interface ShippingListPageInternals {
  methods: () => ShippingMethod[];
  filteredMethods: () => ShippingMethod[];
  searchTerm: { (): string; set: (value: string) => void };
  statusFilter: { (): ShippingMethodStatusFilter; set: (value: ShippingMethodStatusFilter) => void };
  page: { (): number; set: (value: number) => void };
  totalPages: () => number;
  clearFilters: () => void;
  toggleStatus: (method: ShippingMethod) => void;
  confirmDeleteMethod: (method: ShippingMethod) => void;
  deleteMethod: () => void;
  pendingDelete: () => ShippingMethod | null;
}

const createPage = async () => {
  await TestBed.configureTestingModule({
    imports: [ShippingMethodsListPage],
    providers: [provideRouter([])]
  }).compileComponents();
  const fixture = TestBed.createComponent(ShippingMethodsListPage);
  fixture.detectChanges();
  return fixture;
};

const internals = (fixture: Awaited<ReturnType<typeof createPage>>) =>
  fixture.componentInstance as unknown as ShippingListPageInternals;

describe('ShippingMethodsListPage', () => {
  beforeEach(() => TestBed.resetTestingModule());

  it('populates shipping method rows from ShippingMethodsService', async () => {
    const fixture = await createPage();
    const service = TestBed.inject(ShippingMethodsService);
    const page = internals(fixture);
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelectorAll('tbody tr')).toHaveLength(6);
    expect(page.methods()).toHaveLength(service.methods().length);
    expect(page.methods).toBe(service.methods);
    expect(compiled.querySelector('.method-cell')?.textContent).toContain('Standard Delivery');
    expect(compiled.querySelector('.cost-cell')?.textContent).toContain('45,000');
    expect(compiled.querySelector('.delivery-cell')?.textContent).toContain('3-5 business days');
    expect(compiled.querySelector('.status-badge')?.textContent).toContain('Enabled');
  });

  it('filters shipping methods by name, description, and delivery time', async () => {
    const fixture = await createPage();
    const page = internals(fixture);
    const compiled = fixture.nativeElement as HTMLElement;
    const searchInput = compiled.querySelector('input[type="search"]') as HTMLInputElement;

    searchInput.value = 'Express';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(page.filteredMethods()).toHaveLength(1);
    expect(page.filteredMethods()[0].id).toBe('shipping-002');

    searchInput.value = 'worldwide';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(page.filteredMethods()).toHaveLength(1);
    expect(page.filteredMethods()[0].id).toBe('shipping-006');

    searchInput.value = 'business days';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(page.filteredMethods()).toHaveLength(4);
  });

  it('filters shipping methods by enabled and disabled status', async () => {
    const fixture = await createPage();
    const page = internals(fixture);
    const compiled = fixture.nativeElement as HTMLElement;
    const statusSelect = compiled.querySelector('select') as HTMLSelectElement;

    statusSelect.value = 'inactive';
    statusSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(page.statusFilter()).toBe('inactive');
    expect(page.filteredMethods().length).toBeGreaterThan(0);
    expect(page.filteredMethods().every(method => !method.isActive)).toBe(true);
  });

  it('paginates results and clears all filters', async () => {
    const fixture = await createPage();
    const page = internals(fixture);
    const compiled = fixture.nativeElement as HTMLElement;

    expect(page.totalPages()).toBe(2);
    expect(compiled.querySelectorAll('tbody tr')).toHaveLength(6);

    page.page.set(2);
    fixture.detectChanges();
    expect(compiled.querySelectorAll('tbody tr')).toHaveLength(2);

    page.searchTerm.set('Standard');
    page.statusFilter.set('active');
    fixture.detectChanges();
    expect(page.filteredMethods()).toHaveLength(1);

    page.clearFilters();
    fixture.detectChanges();

    expect(page.searchTerm()).toBe('');
    expect(page.statusFilter()).toBe('all');
    expect(page.page()).toBe(1);
    expect(page.filteredMethods()).toHaveLength(8);
  });

  it('enables and disables a shipping method', async () => {
    const fixture = await createPage();
    const service = TestBed.inject(ShippingMethodsService);
    const notifications = TestBed.inject(NotificationService);
    const page = internals(fixture);
    const method = service.getById('shipping-001')!;

    page.toggleStatus(method);
    fixture.detectChanges();

    expect(service.getById('shipping-001')?.isActive).toBe(false);
    expect(notifications.current()?.message).toBe('Shipping method disabled.');

    page.toggleStatus(service.getById('shipping-001')!);
    fixture.detectChanges();

    expect(service.getById('shipping-001')?.isActive).toBe(true);
    expect(notifications.current()?.message).toBe('Shipping method enabled.');
  });

  it('deletes a shipping method through the shared confirmation flow', async () => {
    const fixture = await createPage();
    const service = TestBed.inject(ShippingMethodsService);
    const notifications = TestBed.inject(NotificationService);
    const page = internals(fixture);
    const method = service.getById('shipping-008')!;

    page.confirmDeleteMethod(method);
    expect(page.pendingDelete()?.id).toBe('shipping-008');

    page.deleteMethod();
    fixture.detectChanges();

    expect(service.getById('shipping-008')).toBeUndefined();
    expect(page.pendingDelete()).toBeNull();
    expect(notifications.current()?.message).toBe('Shipping method deleted.');
  });

  it('hides management actions from users without Shipping.Manage', async () => {
    const fixture = await createPage();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('.toggle-action')).toBeTruthy();
    expect(compiled.querySelector('.edit-action')).toBeTruthy();
    expect(compiled.querySelector('.delete-action')).toBeTruthy();

    TestBed.inject(PermissionService).setMockUser('user-006');
    fixture.detectChanges();

    expect(compiled.querySelector('.toggle-action')).toBeNull();
    expect(compiled.querySelector('.edit-action')).toBeNull();
    expect(compiled.querySelector('.delete-action')).toBeNull();
    expect(compiled.querySelectorAll('tbody tr')).toHaveLength(6);
  });

  it('switches page copy and direction for English, Persian, German, and Arabic', async () => {
    const fixture = await createPage();
    const i18n = TestBed.inject(AdminLanguageService);
    const compiled = fixture.nativeElement as HTMLElement;

    const cases = [
      { language: 'en', direction: 'ltr', title: 'Shipping Methods' },
      { language: 'fa', direction: 'rtl', title: 'روش‌های ارسال' },
      { language: 'de', direction: 'ltr', title: 'Versandarten' },
      { language: 'ar', direction: 'rtl', title: 'طرق الشحن' }
    ] as const;

    for (const testCase of cases) {
      i18n.language.set(testCase.language);
      fixture.detectChanges();

      expect(compiled.querySelector('main')?.getAttribute('dir')).toBe(testCase.direction);
      expect(compiled.querySelector('h1')?.textContent).toContain(testCase.title);
    }
  });
});

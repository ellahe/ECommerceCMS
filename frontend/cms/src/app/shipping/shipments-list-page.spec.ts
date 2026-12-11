import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AdminLanguageService } from '../admin-language.service';
import { NotificationService } from '../access-control/services/notification.service';
import { PermissionService } from '../access-control/services/permission.service';
import type { Shipment, ShipmentStatusFilter } from './shipment.models';
import { ShipmentsListPage } from './shipments-list-page';
import { ShipmentsService } from './shipments.service';

interface ShipmentsListPageInternals {
  shipments: () => Shipment[];
  filteredShipments: () => Shipment[];
  visibleShipments: () => Shipment[];
  statuses: readonly string[];
  searchTerm: { (): string; set: (value: string) => void };
  statusFilter: { (): ShipmentStatusFilter; set: (value: ShipmentStatusFilter) => void };
  methodFilter: { (): string; set: (value: string) => void };
  page: { (): number; set: (value: number) => void };
  totalPages: () => number;
  selectedShipment: { (): Shipment | null; set: (value: Shipment | null) => void };
  clearFilters: () => void;
  goToPage: (page: number) => void;
  updateStatus: (shipment: Shipment, event: Event) => void;
}

const createPage = async () => {
  await TestBed.configureTestingModule({
    imports: [ShipmentsListPage],
    providers: [provideRouter([])]
  }).compileComponents();
  const fixture = TestBed.createComponent(ShipmentsListPage);
  fixture.detectChanges();
  return fixture;
};

const internals = (fixture: Awaited<ReturnType<typeof createPage>>) =>
  fixture.componentInstance as unknown as ShipmentsListPageInternals;

describe('ShipmentsListPage', () => {
  beforeEach(() => TestBed.resetTestingModule());

  it('renders shipment rows from ShipmentsService with shipment, order, carrier, and tracking data', async () => {
    const fixture = await createPage();
    const service = TestBed.inject(ShipmentsService);
    const page = internals(fixture);
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelectorAll('tbody tr')).toHaveLength(6);
    expect(page.shipments()).toHaveLength(service.shipments().length);
    expect(page.shipments).toBe(service.shipments);
    expect(compiled.querySelector('.shipment-number')?.textContent).toContain('SHP-5001');
    expect(compiled.querySelector('.order-cell strong')?.textContent).toContain('ORD-10428');
    expect(compiled.querySelector('.carrier-cell')?.textContent).toContain('TIPAX');
    expect(compiled.querySelector('.tracking-cell')?.textContent).toContain('TIP-88420157');
    expect(page.statuses).toContain('delivered');
    expect(page.statuses).toContain('failed');
  });

  it('searches shipments by number, order, customer, carrier, and tracking number', async () => {
    const fixture = await createPage();
    const page = internals(fixture);
    const compiled = fixture.nativeElement as HTMLElement;
    const searchInput = compiled.querySelector('input[type="search"]') as HTMLInputElement;

    const search = (value: string) => {
      searchInput.value = value;
      searchInput.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    };

    search('SHP-5003');
    expect(page.filteredShipments().map(shipment => shipment.id)).toEqual(['shipment-003']);

    search('ORD-10426');
    expect(page.filteredShipments().map(shipment => shipment.id)).toEqual(['shipment-003']);

    search('نگار');
    expect(page.filteredShipments().map(shipment => shipment.id)).toEqual(['shipment-005']);

    search('FedEx');
    expect(page.filteredShipments().map(shipment => shipment.id)).toEqual(['shipment-003']);

    search('TIP-88431644');
    expect(page.filteredShipments().map(shipment => shipment.id)).toEqual(['shipment-007']);
  });

  it('filters shipments by status and shipping method', async () => {
    const fixture = await createPage();
    const page = internals(fixture);
    const compiled = fixture.nativeElement as HTMLElement;
    const selects = compiled.querySelectorAll<HTMLSelectElement>('.filter-field select');
    const [statusSelect, methodSelect] = Array.from(selects);

    statusSelect.value = 'delivered';
    statusSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(page.statusFilter()).toBe('delivered');
    expect(page.filteredShipments().every(shipment => shipment.status === 'delivered')).toBe(true);
    expect(page.filteredShipments()).toHaveLength(2);

    statusSelect.value = 'all';
    statusSelect.dispatchEvent(new Event('change'));
    methodSelect.value = 'shipping-002';
    methodSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(page.methodFilter()).toBe('shipping-002');
    expect(page.filteredShipments().every(shipment => shipment.shippingMethodId === 'shipping-002')).toBe(true);
    expect(page.filteredShipments()).toHaveLength(2);

    statusSelect.value = 'failed';
    statusSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(page.filteredShipments()).toHaveLength(0);

    methodSelect.value = 'all';
    methodSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(page.filteredShipments()).toHaveLength(1);
    expect(page.filteredShipments()[0].id).toBe('shipment-007');
  });

  it('paginates results and resets paging when filters change', async () => {
    const fixture = await createPage();
    const page = internals(fixture);
    const compiled = fixture.nativeElement as HTMLElement;

    expect(page.totalPages()).toBe(2);
    expect(compiled.querySelectorAll('tbody tr')).toHaveLength(6);

    page.goToPage(2);
    fixture.detectChanges();
    expect(compiled.querySelectorAll('tbody tr')).toHaveLength(1);
    expect(page.visibleShipments()[0].id).toBe('shipment-007');

    const searchInput = compiled.querySelector('input[type="search"]') as HTMLInputElement;
    searchInput.value = 'TIPAX';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(page.filteredShipments()).toHaveLength(2);
    expect(page.page()).toBe(1);
    expect(compiled.querySelectorAll('tbody tr')).toHaveLength(2);
  });

  it('clears all filters and restores the full first page', async () => {
    const fixture = await createPage();
    const page = internals(fixture);

    page.searchTerm.set('FedEx');
    page.statusFilter.set('delivered');
    page.methodFilter.set('shipping-002');
    page.page.set(2);
    fixture.detectChanges();

    page.clearFilters();
    fixture.detectChanges();

    expect(page.searchTerm()).toBe('');
    expect(page.statusFilter()).toBe('all');
    expect(page.methodFilter()).toBe('all');
    expect(page.page()).toBe(1);
    expect(page.filteredShipments()).toHaveLength(7);
  });

  it('updates a shipment status through the workflow control', async () => {
    const fixture = await createPage();
    const service = TestBed.inject(ShipmentsService);
    const notifications = TestBed.inject(NotificationService);
    const page = internals(fixture);
    const shipment = service.getById('shipment-001')!;
    const compiled = fixture.nativeElement as HTMLElement;
    const statusSelect = compiled.querySelector('.status-select') as HTMLSelectElement;

    expect(statusSelect.value).toBe('processing');

    page.updateStatus(shipment, { target: { value: 'shipped' } } as unknown as Event);
    fixture.detectChanges();

    expect(service.getById('shipment-001')?.status).toBe('shipped');
    expect(notifications.current()?.message).toBe('Shipment status updated.');
  });

  it('opens the shipment details dialog from the shipment number and view action', async () => {
    const fixture = await createPage();
    const compiled = fixture.nativeElement as HTMLElement;

    (compiled.querySelector('.shipment-number') as HTMLButtonElement).click();
    fixture.detectChanges();

    const dialog = compiled.querySelector('.cms-details-dialog');
    expect(dialog).toBeTruthy();
    expect(dialog?.textContent).toContain('SHP-5001');
    expect(dialog?.textContent).toContain('TIPAX');
    expect(dialog?.textContent).toContain('TIP-88420157');

    (dialog?.querySelector('header button') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(compiled.querySelector('.cms-details-dialog')).toBeNull();
  });

  it('hides management controls from users without Shipping.Manage', async () => {
    const fixture = await createPage();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('.status-select')).toBeTruthy();
    expect(compiled.querySelector('.primary-action')).toBeTruthy();
    expect(compiled.querySelectorAll('.row-actions a').length).toBe(6);

    TestBed.inject(PermissionService).setMockUser('user-006');
    fixture.detectChanges();

    expect(compiled.querySelector('.status-select')).toBeNull();
    expect(compiled.querySelector('.status-badge')).toBeTruthy();
    expect(compiled.querySelector('.primary-action')).toBeNull();
    expect(compiled.querySelectorAll('.row-actions a')).toHaveLength(0);
    expect(compiled.querySelectorAll('tbody tr')).toHaveLength(6);
  });

  it('switches page copy and direction for English, Persian, German, and Arabic', async () => {
    const fixture = await createPage();
    const i18n = TestBed.inject(AdminLanguageService);
    const compiled = fixture.nativeElement as HTMLElement;

    const cases = [
      { language: 'en', direction: 'ltr', title: 'Shipments' },
      { language: 'fa', direction: 'rtl', title: 'محموله‌ها' },
      { language: 'de', direction: 'ltr', title: 'Sendungen' },
      { language: 'ar', direction: 'rtl', title: 'الشحنات' }
    ] as const;

    for (const testCase of cases) {
      i18n.language.set(testCase.language);
      fixture.detectChanges();

      expect(compiled.querySelector('main')?.getAttribute('dir')).toBe(testCase.direction);
      expect(compiled.querySelector('h1')?.textContent).toContain(testCase.title);
    }
  });
});

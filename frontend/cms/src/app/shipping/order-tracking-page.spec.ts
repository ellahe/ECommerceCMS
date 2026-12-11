import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AdminLanguageService } from '../admin-language.service';
import type { TrackingRecord } from './order-tracking.models';
import { OrderTrackingPage } from './order-tracking-page';
import { OrderTrackingService } from './order-tracking.service';
import type { ShipmentStatusFilter } from './shipment.models';

interface OrderTrackingPageInternals {
  records: () => TrackingRecord[];
  filteredRecords: () => TrackingRecord[];
  visibleRecords: () => TrackingRecord[];
  searchTerm: { (): string; set: (value: string) => void };
  statusFilter: { (): ShipmentStatusFilter; set: (value: ShipmentStatusFilter) => void };
  carrierFilter: { (): string; set: (value: string) => void };
  page: { (): number; set: (value: number) => void };
  totalPages: () => number;
  selectedRecord: { (): TrackingRecord | null; set: (value: TrackingRecord | null) => void };
  clearFilters: () => void;
  goToPage: (page: number) => void;
  hasTracking: (record: TrackingRecord) => boolean;
}

const createPage = async () => {
  await TestBed.configureTestingModule({
    imports: [OrderTrackingPage],
    providers: [provideRouter([])]
  }).compileComponents();
  const fixture = TestBed.createComponent(OrderTrackingPage);
  fixture.detectChanges();
  return fixture;
};

const internals = (fixture: Awaited<ReturnType<typeof createPage>>) =>
  fixture.componentInstance as unknown as OrderTrackingPageInternals;

describe('OrderTrackingPage', () => {
  beforeEach(() => TestBed.resetTestingModule());

  it('renders tracking rows from shipment data with status and missing tracking handled', async () => {
    const fixture = await createPage();
    const service = TestBed.inject(OrderTrackingService);
    const page = internals(fixture);
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelectorAll('tbody tr')).toHaveLength(6);
    expect(page.records()).toHaveLength(service.records().length);
    expect(page.records).toBe(service.records);
    expect(compiled.querySelector('.shipment-number')?.textContent).toContain('SHP-5001');
    expect(compiled.querySelector('.order-cell strong')?.textContent).toContain('ORD-10428');
    expect(compiled.querySelector('.carrier-cell')?.textContent).toContain('TIPAX');
    expect(compiled.querySelector('.tracking-cell')?.textContent).toContain('TIP-88420157');
    expect(compiled.querySelector('.status-badge')?.textContent).toContain('Processing');
    expect(compiled.querySelector('.tracking-missing')?.textContent).toContain('No tracking number');
  });

  it('searches tracking records by shipment, order, customer, carrier, and tracking number', async () => {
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
    expect(page.filteredRecords().map(record => record.shipment.id)).toEqual(['shipment-003']);

    search('ORD-10399');
    expect(page.filteredRecords()).toHaveLength(0);

    search('ORD-10426');
    expect(page.filteredRecords().map(record => record.shipment.id)).toEqual(['shipment-003']);

    search('نگار');
    expect(page.filteredRecords().map(record => record.shipment.id)).toEqual(['shipment-005']);

    search('FedEx');
    expect(page.filteredRecords().map(record => record.shipment.id)).toEqual(['shipment-003']);

    search('TIP-88431644');
    expect(page.filteredRecords().map(record => record.shipment.id)).toEqual(['shipment-007']);
  });

  it('filters tracking records by current status and carrier', async () => {
    const fixture = await createPage();
    const page = internals(fixture);
    const compiled = fixture.nativeElement as HTMLElement;
    const [statusSelect, carrierSelect] = Array.from(compiled.querySelectorAll<HTMLSelectElement>('.filter-field select'));

    statusSelect.value = 'delivered';
    statusSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(page.statusFilter()).toBe('delivered');
    expect(page.filteredRecords()).toHaveLength(2);
    expect(page.filteredRecords().every(record => record.shipment.status === 'delivered')).toBe(true);

    statusSelect.value = 'all';
    statusSelect.dispatchEvent(new Event('change'));
    carrierSelect.value = 'TIPAX';
    carrierSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(page.carrierFilter()).toBe('TIPAX');
    expect(page.filteredRecords().map(record => record.shipment.id)).toEqual(['shipment-001', 'shipment-007']);

    statusSelect.value = 'failed';
    statusSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(page.filteredRecords().map(record => record.shipment.id)).toEqual(['shipment-007']);
  });

  it('paginates results and resets to the first page when filtering', async () => {
    const fixture = await createPage();
    const page = internals(fixture);
    const compiled = fixture.nativeElement as HTMLElement;

    expect(page.totalPages()).toBe(2);
    expect(compiled.querySelectorAll('tbody tr')).toHaveLength(6);

    page.goToPage(2);
    fixture.detectChanges();
    expect(compiled.querySelectorAll('tbody tr')).toHaveLength(1);
    expect(page.visibleRecords()[0].shipment.id).toBe('shipment-007');

    const searchInput = compiled.querySelector('input[type="search"]') as HTMLInputElement;
    searchInput.value = 'TIPAX';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(page.filteredRecords()).toHaveLength(2);
    expect(page.page()).toBe(1);
    expect(compiled.querySelectorAll('tbody tr')).toHaveLength(2);
  });

  it('clears all filters and restores the full first page', async () => {
    const fixture = await createPage();
    const page = internals(fixture);

    page.searchTerm.set('FedEx');
    page.statusFilter.set('delivered');
    page.carrierFilter.set('TIPAX');
    page.page.set(2);
    fixture.detectChanges();

    page.clearFilters();
    fixture.detectChanges();

    expect(page.searchTerm()).toBe('');
    expect(page.statusFilter()).toBe('all');
    expect(page.carrierFilter()).toBe('all');
    expect(page.page()).toBe(1);
    expect(page.filteredRecords()).toHaveLength(7);
  });

  it('shows the timeline chronologically in the details dialog', async () => {
    const fixture = await createPage();
    const service = TestBed.inject(OrderTrackingService);
    const page = internals(fixture);
    const compiled = fixture.nativeElement as HTMLElement;

    page.selectedRecord.set(service.getByShipmentId('shipment-003')!);
    fixture.detectChanges();

    const dialog = compiled.querySelector('.cms-details-dialog');
    expect(dialog).toBeTruthy();
    expect(dialog?.textContent).toContain('SHP-5003');
    expect(dialog?.textContent).toContain('FDX-77120936');

    const eventTitles = Array.from(dialog!.querySelectorAll('.tracking-event strong')).map(element => element.textContent?.trim());
    expect(eventTitles).toEqual(['Pending', 'Processing', 'Shipped', 'In Transit', 'Out for Delivery', 'Delivered']);

    const formatter = new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    const expectedTimes = service.getByShipmentId('shipment-003')!.events.map(event => formatter.format(new Date(event.timestamp)));
    const renderedTimes = Array.from(dialog!.querySelectorAll('.tracking-event-copy span')).map(element => element.textContent?.trim());
    expect(renderedTimes).toEqual(expectedTimes);
  });

  it('shows missing tracking information gracefully in the details dialog', async () => {
    const fixture = await createPage();
    const service = TestBed.inject(OrderTrackingService);
    const page = internals(fixture);
    const compiled = fixture.nativeElement as HTMLElement;

    const record = service.getByShipmentId('shipment-004')!;
    expect(page.hasTracking(record)).toBe(false);

    page.selectedRecord.set(record);
    fixture.detectChanges();

    const dialog = compiled.querySelector('.cms-details-dialog');
    expect(dialog?.textContent).toContain('Not available');
    const eventTitles = Array.from(dialog!.querySelectorAll('.tracking-event strong')).map(element => element.textContent?.trim());
    expect(eventTitles).toEqual(['Pending']);

    (dialog?.querySelector('header button') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(compiled.querySelector('.cms-details-dialog')).toBeNull();
  });

  it('stays read-only with no create, edit, delete, or status controls', async () => {
    const fixture = await createPage();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('.primary-action')).toBeNull();
    expect(compiled.querySelectorAll('tbody select')).toHaveLength(0);
    expect(compiled.querySelectorAll('a[href*="/edit"]')).toHaveLength(0);
    expect(compiled.querySelectorAll('.cms-danger-action')).toHaveLength(0);
    expect(compiled.querySelectorAll('tbody form')).toHaveLength(0);
  });

  it('switches page copy and direction for English, Persian, German, and Arabic', async () => {
    const fixture = await createPage();
    const i18n = TestBed.inject(AdminLanguageService);
    const compiled = fixture.nativeElement as HTMLElement;

    const cases = [
      { language: 'en', direction: 'ltr', title: 'Order Tracking' },
      { language: 'fa', direction: 'rtl', title: 'پیگیری سفارش' },
      { language: 'de', direction: 'ltr', title: 'Sendungsverfolgung' },
      { language: 'ar', direction: 'rtl', title: 'تتبع الطلبات' }
    ] as const;

    for (const testCase of cases) {
      i18n.language.set(testCase.language);
      fixture.detectChanges();

      expect(compiled.querySelector('main')?.getAttribute('dir')).toBe(testCase.direction);
      expect(compiled.querySelector('h1')?.textContent).toContain(testCase.title);
    }
  });
});

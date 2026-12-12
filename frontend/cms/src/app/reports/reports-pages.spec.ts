import { Type, WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MOCK_CUSTOMERS } from '../customers/customers.mock';
import { MOCK_PRODUCTS } from '../products/product-mock-data';
import { CustomersReportPage } from './customers-report-page';
import { InventoryReportPage } from './inventory-report-page';
import { OrdersReportPage } from './orders-report-page';
import { ProductsReportPage } from './products-report-page';
import { ReportsOverviewPage } from './reports-overview-page';
import { SalesReportPage } from './sales-report-page';
import type { OrderStatus, ReportBucketAggregate, ReportDateRange, ReportPeriod } from './report.models';
import { ReportsService } from './reports.service';

interface FilterState {
  period: WritableSignal<ReportPeriod>;
  range: () => ReportDateRange;
  setPeriod(period: ReportPeriod): void;
}

async function create(component: Type<unknown>) {
  await TestBed.configureTestingModule({
    imports: [component],
    providers: [provideRouter([])]
  }).compileComponents();
  const fixture = TestBed.createComponent(component);
  fixture.detectChanges();
  return fixture;
}

describe('Reports pages', () => {
  beforeEach(() => TestBed.resetTestingModule());

  it('renders the overview with KPIs and links to every report', async () => {
    const fixture = await create(ReportsOverviewPage);
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelectorAll('.kpi-card')).toHaveLength(4);
    expect(compiled.querySelectorAll('.report-link-card')).toHaveLength(5);
    expect(compiled.querySelector<HTMLAnchorElement>('a[href="/reports/sales"]')).toBeTruthy();
    expect(compiled.querySelector<HTMLAnchorElement>('a[href="/reports/orders"]')).toBeTruthy();
    expect(compiled.querySelector<HTMLAnchorElement>('a[href="/reports/best-sellers"]')).toBeTruthy();
    expect(compiled.querySelector<HTMLAnchorElement>('a[href="/reports/customers"]')).toBeTruthy();
    expect(compiled.querySelector<HTMLAnchorElement>('a[href="/reports/inventory"]')).toBeTruthy();
  });

  it('recomputes sales KPIs and series when the period changes', async () => {
    const fixture = await create(SalesReportPage);
    const page = fixture.componentInstance as unknown as {
      filters: FilterState;
      summary: () => { revenue: number; orderCount: number };
      series: () => ReportBucketAggregate[];
    };
    const initial = page.series().length;

    expect(initial).toBeGreaterThan(7);
    const beforeRevenue = page.summary().revenue;

    page.filters.setPeriod('7d');
    fixture.detectChanges();

    expect(page.filters.range().start <= page.filters.range().end).toBe(true);
    expect(page.series()).toHaveLength(7);
    expect(page.summary().revenue).toBeLessThanOrEqual(beforeRevenue);
  });

  it('limits sales totals to the selected category', async () => {
    const fixture = await create(SalesReportPage);
    const page = fixture.componentInstance as unknown as {
      summary: () => { revenue: number; orderCount: number };
      updateCategory(event: Event): void;
    };
    const allRevenue = page.summary().revenue;

    page.updateCategory({ target: { value: 'electronics' } } as unknown as Event);
    fixture.detectChanges();

    expect(page.summary().revenue).toBeGreaterThan(0);
    expect(page.summary().revenue).toBeLessThan(allRevenue);
  });

  it('filters orders and their summary by status', async () => {
    const fixture = await create(OrdersReportPage);
    const page = fixture.componentInstance as unknown as {
      orders: () => { status: OrderStatus }[];
      breakdown: () => { status: OrderStatus; count: number }[];
      updateStatus(event: Event): void;
    };
    expect(page.orders().length).toBeGreaterThan(0);

    page.updateStatus({ target: { value: 'completed' } } as unknown as Event);
    fixture.detectChanges();

    expect(page.orders().length).toBeGreaterThan(0);
    expect(page.orders().every(order => order.status === 'completed')).toBe(true);
    expect(page.breakdown()).toHaveLength(1);
    expect(page.breakdown()[0].status).toBe('completed');
    expect(page.breakdown()[0].count).toBe(page.orders().length);
  });

  it('filters product performance by category', async () => {
    const fixture = await create(ProductsReportPage);
    const page = fixture.componentInstance as unknown as {
      performance: () => { productId: string; quantity: number }[];
      bestSellers: () => { productId: string }[];
      updateCategory(event: Event): void;
    };
    const allCount = page.performance().length;

    page.updateCategory({ target: { value: 'home' } } as unknown as Event);
    fixture.detectChanges();

    expect(page.performance().length).toBeGreaterThan(0);
    expect(page.performance().length).toBeLessThan(allCount);
    expect(page.performance().every(row => productCategory(row.productId) === 'home')).toBe(true);
    expect(page.bestSellers().every(row => productCategory(row.productId) === 'home')).toBe(true);
  });

  it('filters customers by group', async () => {
    const fixture = await create(CustomersReportPage);
    const page = fixture.componentInstance as unknown as {
      rows: () => { customerId: string }[];
      topCustomers: () => { customerId: string }[];
      updateGroup(event: Event): void;
    };
    page.updateGroup({ target: { value: 'group-003' } } as unknown as Event);
    fixture.detectChanges();

    const members = new Set(MOCK_CUSTOMERS.filter(customer => customer.groupId === 'group-003').map(customer => customer.id));
    expect(page.rows().length).toBeGreaterThan(0);
    expect(page.rows().every(row => members.has(row.customerId))).toBe(true);
    expect(page.topCustomers().every(row => members.has(row.customerId))).toBe(true);
  });

  it('filters inventory totals and rows by warehouse', async () => {
    const fixture = await create(InventoryReportPage);
    const page = fixture.componentInstance as unknown as {
      summary: () => { totalUnits: number; rows: { warehouseId: string | null }[] };
      updateWarehouse(event: Event): void;
    };
    const allUnits = page.summary().totalUnits;

    page.updateWarehouse({ target: { value: 'karaj' } } as unknown as Event);
    fixture.detectChanges();

    expect(page.summary().totalUnits).toBeLessThan(allUnits);
    expect(page.summary().rows.length).toBeGreaterThan(0);
    expect(page.summary().rows.every(row => row.warehouseId === 'karaj')).toBe(true);
  });

  it('keeps signals aligned with the injected service', async () => {
    await create(SalesReportPage);
    const service = TestBed.inject(ReportsService);

    expect(service.orders.length).toBeGreaterThan(0);
    expect(service.categories.length).toBeGreaterThan(0);
  });
});

function productCategory(productId: string): string | undefined {
  return MOCK_PRODUCTS.find(product => product.id === productId)?.categoryId;
}

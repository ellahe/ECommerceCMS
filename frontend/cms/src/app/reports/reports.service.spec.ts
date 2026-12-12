import { MOCK_CUSTOMERS } from '../customers/customers.mock';
import { MOCK_PRODUCTS } from '../products/product-mock-data';
import { addDays, todayIsoDate } from './report-dates';
import { ReportsService } from './reports.service';

describe('ReportsService', () => {
  let service: ReportsService;

  beforeEach(() => {
    service = new ReportsService();
  });

  const lastDays = (days: number) => {
    const end = todayIsoDate();
    return { start: addDays(end, -(days - 1)), end };
  };

  it('sums sales revenue, order count, and average from matching orders', () => {
    const range = lastDays(30);
    const orders = service.filterOrders(range, { categoryId: 'all' });
    const summary = service.salesSummary(range, 'all');
    const revenue = orders.reduce((sum, order) => sum + order.total, 0);

    expect(summary.orderCount).toBe(orders.length);
    expect(summary.revenue).toBe(revenue);
    expect(summary.averageOrderValue).toBeCloseTo(orders.length ? revenue / orders.length : 0, 5);
  });

  it('restricts category revenue to matching product lines while keeping order count', () => {
    const range = lastDays(90);
    const orders = service.filterOrders(range, { categoryId: 'electronics' });
    const summary = service.salesSummary(range, 'electronics');
    const expected = orders.reduce(
      (sum, order) => sum + order.lines
        .filter(line => productCategory(line.productId) === 'electronics')
        .reduce((lineSum, line) => lineSum + line.revenue, 0),
      0
    );

    expect(summary.orderCount).toBe(orders.length);
    expect(summary.revenue).toBe(expected);
    expect(orders.every(order => order.lines.some(line => productCategory(line.productId) === 'electronics'))).toBe(true);
  });

  it('builds a status breakdown that reconciles with the filtered order count', () => {
    const range = lastDays(90);
    const breakdown = service.statusBreakdown(range);

    expect(breakdown.map(row => row.status)).toEqual(['pending', 'processing', 'completed', 'cancelled', 'refunded']);
    const total = breakdown.reduce((sum, row) => sum + row.count, 0);
    expect(total).toBe(service.filterOrders(range).length);
    expect(breakdown.reduce((sum, row) => sum + row.value, 0)).toBe(service.filterOrders(range).reduce((sum, order) => sum + order.total, 0));
  });

  it('aggregates product performance and keeps products with no sales', () => {
    const range = lastDays(90);
    const rows = service.productPerformance(range);
    const orderRevenue = service.filterOrders(range).reduce((sum, order) => sum + order.total, 0);

    expect(rows).toHaveLength(MOCK_PRODUCTS.length);
    expect(rows.reduce((sum, row) => sum + row.revenue, 0)).toBe(orderRevenue);
    expect(rows).toEqual([...rows].sort((left, right) => right.revenue - left.revenue || right.quantity - left.quantity || left.name.localeCompare(right.name)));
  });

  it('filters product performance by category', () => {
    const range = lastDays(30);
    const rows = service.productPerformance(range, 'fashion');

    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every(row => productCategory(row.productId) === 'fashion')).toBe(true);
  });

  it('derives customer summary from performance rows', () => {
    const range = lastDays(90);
    const rows = service.customerPerformance(range);
    const summary = service.customerSummary(range);

    expect(summary.uniqueCustomers).toBe(rows.length);
    expect(summary.newCustomers + summary.returningCustomers).toBe(summary.uniqueCustomers);
    expect(summary.returningCustomers).toBeGreaterThan(0);
    expect(rows.every((row, index) => index === 0 || rows[index - 1].value >= row.value)).toBe(true);
    expect(rows.every(row => row.firstOrderDate <= range.end)).toBe(true);
  });

  it('marks customers acquired inside a one-year window as new', () => {
    const end = todayIsoDate();
    const range = { start: addDays(end, -364), end };
    const summary = service.customerSummary(range);

    expect(summary.uniqueCustomers).toBeGreaterThan(0);
    expect(summary.newCustomers).toBe(summary.uniqueCustomers);
    expect(summary.returningCustomers).toBe(0);
  });

  it('produces one growth bucket per day for a one-week range', () => {
    const growth = service.customerGrowth(lastDays(7));

    expect(growth).toHaveLength(7);
    expect(growth.every(point => point.newCustomers >= 0 && point.returningCustomers >= 0)).toBe(true);
  });

  it('limits customer orders by group', () => {
    const range = lastDays(90);
    const orders = service.filterOrders(range, { groupId: 'group-003' });
    const members = new Set(MOCK_CUSTOMERS.filter(customer => customer.groupId === 'group-003').map(customer => customer.id));

    expect(orders.length).toBeGreaterThan(0);
    expect(orders.every(order => members.has(order.customerId))).toBe(true);
  });

  it('summarizes inventory value, low stock, and warehouse split', () => {
    const range = lastDays(30);
    const summary = service.inventorySummary(range);
    const expectedUnits = MOCK_PRODUCTS
      .filter(product => product.inventory && product.inventory.quantity !== null)
      .reduce((sum, product) => sum + (product.inventory?.quantity ?? 0), 0);
    const expectedValue = MOCK_PRODUCTS
      .filter(product => product.inventory && product.inventory.quantity !== null)
      .reduce((sum, product) => sum + (product.inventory?.quantity ?? 0) * (product.purchasePrice ?? product.regularPrice), 0);

    expect(summary.totalUnits).toBe(expectedUnits);
    expect(summary.totalValue).toBe(expectedValue);
    expect(summary.lowStockCount).toBe(1);
    expect(summary.outOfStockCount).toBe(1);
    expect(summary.warehouses.reduce((sum, row) => sum + row.units, 0)).toBe(expectedUnits);
    expect(summary.rows.find(row => row.productId === 'product-004')?.status).toBe('out-of-stock');
  });

  it('restricts inventory rows and totals to the selected warehouse', () => {
    const range = lastDays(30);
    const summary = service.inventorySummary(range, 'karaj');

    expect(summary.rows.every(row => row.warehouseId === 'karaj')).toBe(true);
    expect(summary.warehouses.map(row => row.warehouseId)).toEqual(['karaj']);
    expect(summary.totalUnits).toBe(
      MOCK_PRODUCTS
        .filter(product => product.inventory?.warehouseId === 'karaj')
        .reduce((sum, product) => sum + (product.inventory?.quantity ?? 0), 0)
    );
  });

  it('returns empty aggregates outside the mock data window', () => {
    const range = { start: '2100-01-01', end: '2100-01-31' };

    expect(service.salesSummary(range)).toEqual({ revenue: 0, orderCount: 0, averageOrderValue: 0 });
    expect(service.statusBreakdown(range).every(row => row.count === 0 && row.value === 0)).toBe(true);
    expect(service.productPerformance(range).every(row => row.quantity === 0 && row.revenue === 0)).toBe(true);
    expect(service.customerSummary(range)).toEqual({ uniqueCustomers: 0, newCustomers: 0, returningCustomers: 0 });
  });

  it('filters orders by date boundaries inclusively', () => {
    const range = lastDays(7);
    const orders = service.filterOrders(range);

    expect(orders.length).toBeGreaterThan(0);
    expect(orders.every(order => order.date >= range.start && order.date <= range.end)).toBe(true);
  });
});

function productCategory(productId: string): string | undefined {
  return MOCK_PRODUCTS.find(product => product.id === productId)?.categoryId;
}

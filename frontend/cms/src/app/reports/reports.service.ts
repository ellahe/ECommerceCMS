import { Injectable } from '@angular/core';
import { MOCK_CUSTOMER_GROUPS } from '../customers/customer-groups.mock';
import { MOCK_CUSTOMERS } from '../customers/customers.mock';
import type { Product } from '../products/product.models';
import { MOCK_PRODUCTS, PRODUCT_CATEGORIES, PRODUCT_WAREHOUSES } from '../products/product-mock-data';
import { buildReportBuckets } from './report-dates';
import { REPORT_ORDERS } from './reports.mock';
import type {
  CustomerGrowthPoint,
  CustomerPerformanceRow,
  CustomerSummary,
  InventoryRow,
  InventoryStatus,
  InventorySummary,
  ProductPerformanceRow,
  ReportBucketAggregate,
  ReportDateRange,
  ReportOrder,
  ReportOrderFilters,
  SalesSummary,
  StatusBreakdownRow,
  WarehouseStockRow
} from './report.models';
import { ORDER_STATUS_SEQUENCE } from './report.models';

const ALL = 'all';

@Injectable({ providedIn: 'root' })
export class ReportsService {
  readonly orders = REPORT_ORDERS;
  readonly products = MOCK_PRODUCTS;
  readonly categories = PRODUCT_CATEGORIES;
  readonly warehouses = PRODUCT_WAREHOUSES;
  readonly customerGroups = MOCK_CUSTOMER_GROUPS;
  readonly customers = MOCK_CUSTOMERS;

  private readonly productById = new Map<string, Product>(MOCK_PRODUCTS.map(product => [product.id, product]));
  private readonly customerById = new Map(MOCK_CUSTOMERS.map(customer => [customer.id, customer]));
  private readonly firstOrderByCustomer = new Map<string, string>();

  constructor() {
    for (const order of [...REPORT_ORDERS].sort((left, right) => left.date.localeCompare(right.date))) {
      if (!this.firstOrderByCustomer.has(order.customerId)) {
        this.firstOrderByCustomer.set(order.customerId, order.date);
      }
    }
  }

  orderValue(order: ReportOrder, categoryId: string = ALL): number {
    if (categoryId === ALL) {
      return order.total;
    }
    return order.lines
      .filter(line => this.productById.get(line.productId)?.categoryId === categoryId)
      .reduce((sum, line) => sum + line.revenue, 0);
  }

  filterOrders(range: ReportDateRange, filters: ReportOrderFilters = {}): ReportOrder[] {
    const categoryId = filters.categoryId ?? ALL;
    const status = filters.status ?? ALL;
    const groupId = filters.groupId ?? ALL;
    return this.orders.filter(order => {
      if (order.date < range.start || order.date > range.end) {
        return false;
      }
      if (status !== ALL && order.status !== status) {
        return false;
      }
      if (groupId !== ALL && this.customerById.get(order.customerId)?.groupId !== groupId) {
        return false;
      }
      if (categoryId !== ALL && !order.lines.some(line => this.productById.get(line.productId)?.categoryId === categoryId)) {
        return false;
      }
      return true;
    });
  }

  salesSummary(range: ReportDateRange, categoryId: string = ALL): SalesSummary {
    const orders = this.filterOrders(range, { categoryId });
    const revenue = orders.reduce((sum, order) => sum + this.orderValue(order, categoryId), 0);
    return {
      revenue,
      orderCount: orders.length,
      averageOrderValue: orders.length ? revenue / orders.length : 0
    };
  }

  salesSeries(range: ReportDateRange, filters: ReportOrderFilters = {}): ReportBucketAggregate[] {
    const buckets = buildReportBuckets(range);
    const orders = this.filterOrders(range, filters);
    return buckets.map(bucket => {
      const bucketOrders = orders.filter(order => order.date >= bucket.start && order.date <= bucket.end);
      return {
        ...bucket,
        orders: bucketOrders.length,
        revenue: bucketOrders.reduce((sum, order) => sum + this.orderValue(order, filters.categoryId), 0)
      };
    });
  }

  statusBreakdown(range: ReportDateRange, categoryId: string = ALL): StatusBreakdownRow[] {
    const orders = this.filterOrders(range, { categoryId });
    return ORDER_STATUS_SEQUENCE.map(status => {
      const matching = orders.filter(order => order.status === status);
      return {
        status,
        count: matching.length,
        value: matching.reduce((sum, order) => sum + this.orderValue(order, categoryId), 0)
      };
    });
  }

  productPerformance(range: ReportDateRange, categoryId: string = ALL): ProductPerformanceRow[] {
    const totals = new Map<string, { quantity: number; revenue: number }>();
    for (const order of this.filterOrders(range)) {
      for (const line of order.lines) {
        const product = this.productById.get(line.productId);
        if (!product || (categoryId !== ALL && product.categoryId !== categoryId)) {
          continue;
        }
        const current = totals.get(product.id) ?? { quantity: 0, revenue: 0 };
        totals.set(product.id, { quantity: current.quantity + line.quantity, revenue: current.revenue + line.revenue });
      }
    }

    return this.products
      .filter(product => categoryId === ALL || product.categoryId === categoryId)
      .map(product => {
        const total = totals.get(product.id) ?? { quantity: 0, revenue: 0 };
        return {
          productId: product.id,
          name: product.name,
          sku: product.sku,
          quantity: total.quantity,
          revenue: total.revenue
        };
      })
      .sort((left, right) => right.revenue - left.revenue || right.quantity - left.quantity || left.name.localeCompare(right.name));
  }

  customerPerformance(range: ReportDateRange, groupId: string = ALL): CustomerPerformanceRow[] {
    const totals = new Map<string, { orders: number; value: number }>();
    for (const order of this.filterOrders(range, { groupId })) {
      const current = totals.get(order.customerId) ?? { orders: 0, value: 0 };
      totals.set(order.customerId, { orders: current.orders + 1, value: current.value + order.total });
    }

    return [...totals.entries()]
      .map(([customerId, total]) => {
        const firstOrderDate = this.firstOrderByCustomer.get(customerId) ?? range.start;
        return {
          customerId,
          name: this.customerById.get(customerId)?.fullName ?? customerId,
          orders: total.orders,
          value: total.value,
          firstOrderDate,
          isNew: firstOrderDate >= range.start
        };
      })
      .sort((left, right) => right.value - left.value || right.orders - left.orders);
  }

  customerSummary(range: ReportDateRange, groupId: string = ALL): CustomerSummary {
    const rows = this.customerPerformance(range, groupId);
    const newCustomers = rows.filter(row => row.isNew).length;
    return {
      uniqueCustomers: rows.length,
      newCustomers,
      returningCustomers: rows.length - newCustomers
    };
  }

  customerGrowth(range: ReportDateRange, groupId: string = ALL): CustomerGrowthPoint[] {
    const buckets = buildReportBuckets(range);
    const orders = this.filterOrders(range, { groupId });
    return buckets.map(bucket => {
      const customerIds = new Set(
        orders
          .filter(order => order.date >= bucket.start && order.date <= bucket.end)
          .map(order => order.customerId)
      );
      let newCustomers = 0;
      for (const customerId of customerIds) {
        const firstOrder = this.firstOrderByCustomer.get(customerId);
        if (firstOrder && firstOrder >= bucket.start && firstOrder <= bucket.end) {
          newCustomers += 1;
        }
      }
      return {
        key: bucket.key,
        start: bucket.start,
        newCustomers,
        returningCustomers: customerIds.size - newCustomers
      };
    });
  }

  inventorySummary(range: ReportDateRange, warehouseId: string = ALL): InventorySummary {
    const soldByProduct = new Map<string, number>();
    for (const order of this.filterOrders(range)) {
      for (const line of order.lines) {
        soldByProduct.set(line.productId, (soldByProduct.get(line.productId) ?? 0) + line.quantity);
      }
    }

    const rows: InventoryRow[] = [];
    for (const product of this.products) {
      const inventory = product.inventory;
      if (!inventory || inventory.quantity === null) {
        continue;
      }
      if (warehouseId !== ALL && inventory.warehouseId !== warehouseId) {
        continue;
      }
      const minimumQuantity = inventory.minimumQuantity ?? 0;
      rows.push({
        productId: product.id,
        name: product.name,
        sku: product.sku,
        quantity: inventory.quantity,
        minimumQuantity,
        warehouseId: inventory.warehouseId,
        value: inventory.quantity * (product.purchasePrice ?? product.regularPrice),
        soldInPeriod: soldByProduct.get(product.id) ?? 0,
        status: inventoryStatus(inventory.quantity, minimumQuantity)
      });
    }

    rows.sort((left, right) => statusWeight(left.status) - statusWeight(right.status) || left.quantity - right.quantity);

    const warehouseTotals = new Map<string, WarehouseStockRow>();
    for (const row of rows) {
      if (!row.warehouseId) {
        continue;
      }
      const current = warehouseTotals.get(row.warehouseId) ?? { warehouseId: row.warehouseId, units: 0, value: 0 };
      current.units += row.quantity;
      current.value += row.value;
      warehouseTotals.set(row.warehouseId, current);
    }

    return {
      totalUnits: rows.reduce((sum, row) => sum + row.quantity, 0),
      totalValue: rows.reduce((sum, row) => sum + row.value, 0),
      lowStockCount: rows.filter(row => row.status === 'low-stock').length,
      outOfStockCount: rows.filter(row => row.status === 'out-of-stock').length,
      rows,
      warehouses: [...warehouseTotals.values()].sort((left, right) => right.units - left.units)
    };
  }
}

function inventoryStatus(quantity: number, minimumQuantity: number): InventoryStatus {
  if (quantity <= 0) {
    return 'out-of-stock';
  }
  return quantity <= minimumQuantity ? 'low-stock' : 'in-stock';
}

function statusWeight(status: InventoryStatus): number {
  return status === 'out-of-stock' ? 0 : status === 'low-stock' ? 1 : 2;
}

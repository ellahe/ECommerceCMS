import type { OrderStatus } from '../orders/order.models';
import { MOCK_CUSTOMERS } from '../customers/customers.mock';
import { MOCK_PRODUCTS } from '../products/product-mock-data';
import type { Product } from '../products/product.models';
import { addDays, todayIsoDate } from './report-dates';
import type { ReportOrder, ReportOrderLine } from './report.models';

const CUSTOMER_ACQUISITION_DAYS_AGO: Record<string, number> = {
  'customer-001': 400,
  'customer-002': 340,
  'customer-003': 280,
  'customer-004': 220,
  'customer-005': 160,
  'customer-006': 100,
  'customer-007': 40,
  'customer-008': 3
};

const CUSTOMER_WEIGHTS: Record<string, number> = {
  'customer-001': 5,
  'customer-002': 3,
  'customer-003': 5,
  'customer-004': 2,
  'customer-005': 4,
  'customer-006': 3,
  'customer-007': 2,
  'customer-008': 1
};

const PRODUCT_WEIGHTS: Record<string, number> = {
  'product-001': 10,
  'product-002': 6,
  'product-003': 8,
  'product-004': 2,
  'product-005': 7,
  'product-006': 3,
  'product-007': 4,
  'product-008': 2
};

const STATUS_WEIGHTS: Record<OrderStatus, number> = {
  pending: 2,
  processing: 2,
  completed: 6,
  cancelled: 1,
  refunded: 1
};

const mulberry32 = (seed: number) => {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
};

const pickWeighted = <T>(items: readonly T[], random: () => number, weightOf: (item: T) => number): T => {
  const total = items.reduce((sum, item) => sum + weightOf(item), 0);
  let roll = random() * total;
  for (const item of items) {
    roll -= weightOf(item);
    if (roll <= 0) {
      return item;
    }
  }
  return items[items.length - 1];
};

const lineFor = (product: Product, random: () => number): ReportOrderLine => {
  const quantity = 1 + Math.floor(random() * 3);
  const unitPrice = product.salePrice ?? product.regularPrice;
  return { productId: product.id, quantity, revenue: unitPrice * quantity };
};

export function createReportOrders(reference = new Date()): ReportOrder[] {
  const today = todayIsoDate(reference);
  const customerIds = MOCK_CUSTOMERS.map(customer => customer.id);
  const orders: ReportOrder[] = [];

  for (let offset = 364; offset >= 0; offset -= 1) {
    const day = addDays(today, -offset);
    const random = mulberry32(offset * 7919 + 17);
    const weekday = new Date(`${day}T00:00:00.000Z`).getUTCDay();
    const isWeekend = weekday === 4 || weekday === 5;
    const orderCount = (isWeekend ? 3 : 2) + Math.floor(random() * 3);
    const eligibleCustomers = customerIds.filter(id => {
      const acquired = CUSTOMER_ACQUISITION_DAYS_AGO[id] ?? 365;
      return addDays(today, -acquired) <= day;
    });

    if (!eligibleCustomers.length) {
      continue;
    }

    for (let index = 0; index < orderCount; index += 1) {
      const customerId = pickWeighted(eligibleCustomers, random, id => CUSTOMER_WEIGHTS[id] ?? 1);
      const lineCount = 1 + Math.floor(random() * 3);
      const availableProducts = [...MOCK_PRODUCTS];
      const lines: ReportOrderLine[] = [];

      for (let lineIndex = 0; lineIndex < lineCount && availableProducts.length; lineIndex += 1) {
        const product = pickWeighted(availableProducts, random, candidate => PRODUCT_WEIGHTS[candidate.id] ?? 1);
        lines.push(lineFor(product, random));
        availableProducts.splice(availableProducts.indexOf(product), 1);
      }

      const status = pickWeighted(Object.keys(STATUS_WEIGHTS) as OrderStatus[], random, candidate => STATUS_WEIGHTS[candidate]);
      orders.push({
        id: `report-order-${day}-${index}`,
        date: day,
        customerId,
        status,
        total: lines.reduce((sum, line) => sum + line.revenue, 0),
        lines
      });
    }
  }

  return orders;
}

export const REPORT_ORDERS: ReportOrder[] = createReportOrders();

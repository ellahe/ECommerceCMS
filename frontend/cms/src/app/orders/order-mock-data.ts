import { MOCK_PRODUCTS } from '../products/product-mock-data';
import type { Order, OrderItem } from './order.models';

interface OrderSeed extends Omit<Order, 'items' | 'subtotal' | 'total'> {
  lines: Array<{ productId: string; quantity: number }>;
}

const makeOrder = (seed: OrderSeed): Order => {
  const items: OrderItem[] = seed.lines.flatMap(line => {
    const product = MOCK_PRODUCTS.find(candidate => candidate.id === line.productId);
    if (!product) {
      return [];
    }
    return [{
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      quantity: line.quantity,
      unitPrice: product.salePrice ?? product.regularPrice
    }];
  });
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  return { ...seed, items, subtotal, total: subtotal + seed.shippingCost };
};

export const MOCK_ORDERS: Order[] = [
  makeOrder({ id: 'order-001', orderNumber: 'ORD-10428', customerId: 'customer-001', customerName: 'سارا احمدی', email: 'sara.ahmadi@example.com', phoneNumber: '+98 912 222 1034', status: 'pending', paymentStatus: 'paid', lines: [{ productId: 'product-001', quantity: 1 }, { productId: 'product-002', quantity: 2 }], shippingCost: 85000, currency: 'IRR', shippingAddress: 'تهران، خیابان ولیعصر، پلاک ۱۲۰', note: '', createdAt: '2026-10-28T08:42:00.000Z' }),
  makeOrder({ id: 'order-002', orderNumber: 'ORD-10427', customerId: 'customer-002', customerName: 'نیما مرادی', email: 'nima.moradi@example.com', phoneNumber: '+98 933 518 2041', status: 'processing', paymentStatus: 'paid', lines: [{ productId: 'product-003', quantity: 1 }], shippingCost: 120000, currency: 'IRR', shippingAddress: 'اصفهان، خیابان چهارباغ، کوچه ۸', note: 'تماس پیش از ارسال', createdAt: '2026-10-27T14:15:00.000Z' }),
  makeOrder({ id: 'order-003', orderNumber: 'ORD-10426', customerId: 'customer-003', customerName: 'مریم کریمی', email: 'maryam.karimi@example.com', phoneNumber: '+98 912 870 6612', status: 'completed', paymentStatus: 'paid', lines: [{ productId: 'product-005', quantity: 3 }], shippingCost: 65000, currency: 'IRR', shippingAddress: 'شیراز، بلوار ارم، ساختمان ۱۴', note: '', createdAt: '2026-10-26T10:06:00.000Z' }),
  makeOrder({ id: 'order-004', orderNumber: 'ORD-10425', customerId: 'customer-004', customerName: 'پرهام نادری', email: 'parham.naderi@example.com', phoneNumber: '+98 901 500 7811', status: 'pending', paymentStatus: 'pending', lines: [{ productId: 'product-004', quantity: 2 }], shippingCost: 75000, currency: 'IRR', shippingAddress: 'کرج، عظیمیه، خیابان سرو', note: '', createdAt: '2026-10-25T18:31:00.000Z' }),
  makeOrder({ id: 'order-005', orderNumber: 'ORD-10424', customerId: 'customer-005', customerName: 'نگار فلاح', email: 'negar.fallah@example.com', phoneNumber: '+98 912 621 9840', status: 'cancelled', paymentStatus: 'refunded', lines: [{ productId: 'product-006', quantity: 1 }], shippingCost: 0, currency: 'IRR', shippingAddress: 'تبریز، خیابان آزادی، مجتمع سپهر', note: 'لغو به درخواست مشتری', createdAt: '2026-10-24T09:10:00.000Z' }),
  makeOrder({ id: 'order-006', orderNumber: 'ORD-10423', customerId: 'customer-006', customerName: 'کیان صادقی', email: 'kian.sadeghi@example.com', phoneNumber: '+98 935 219 7720', status: 'completed', paymentStatus: 'paid', lines: [{ productId: 'product-001', quantity: 2 }], shippingCost: 90000, currency: 'IRR', shippingAddress: 'مشهد، احمدآباد، خیابان محتشمی', note: '', createdAt: '2026-10-23T12:55:00.000Z' }),
  makeOrder({ id: 'order-007', orderNumber: 'ORD-10422', customerId: 'customer-007', customerName: 'هلیا موسوی', email: 'helia.mousavi@example.com', phoneNumber: '+98 912 751 3320', status: 'refunded', paymentStatus: 'refunded', lines: [{ productId: 'product-002', quantity: 1 }, { productId: 'product-005', quantity: 2 }], shippingCost: 70000, currency: 'IRR', shippingAddress: 'رشت، گلسار، بلوار دیلمان', note: '', createdAt: '2026-10-22T16:20:00.000Z' }),
  makeOrder({ id: 'order-008', orderNumber: 'ORD-10421', customerId: 'customer-008', customerName: 'آرمان رضایی', email: 'arman.rezaei@example.com', phoneNumber: '+98 912 345 6789', status: 'processing', paymentStatus: 'failed', lines: [{ productId: 'product-003', quantity: 1 }, { productId: 'product-006', quantity: 1 }], shippingCost: 100000, currency: 'IRR', shippingAddress: 'تهران، نیاوران، خیابان باهنر', note: '', createdAt: '2026-10-21T07:48:00.000Z' })
];

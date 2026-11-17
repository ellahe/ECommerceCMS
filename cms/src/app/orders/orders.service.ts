import { Injectable, signal } from '@angular/core';
import type { Order, OrderDraft, OrderStatus } from './order.models';
import { MOCK_ORDERS } from './order-mock-data';

@Injectable({ providedIn: 'root' })
export class OrdersService {
  private readonly orderState = signal<Order[]>(MOCK_ORDERS.map(order => ({ ...order, items: order.items.map(item => ({ ...item })) })));
  readonly orders = this.orderState.asReadonly();

  getById(id: string): Order | undefined {
    return this.orderState().find(order => order.id === id);
  }

  create(draft: OrderDraft): Order {
    const nextNumber = this.orderState().reduce((max, order) => {
      const numericPart = Number(order.orderNumber.replace(/\D/g, ''));
      return Math.max(max, numericPart);
    }, 10420) + 1;
    const order: Order = {
      ...draft,
      id: crypto.randomUUID(),
      orderNumber: `ORD-${nextNumber}`,
      items: draft.items.map(item => ({ ...item })),
      createdAt: new Date().toISOString()
    };
    this.orderState.update(orders => [order, ...orders]);
    return order;
  }

  update(id: string, draft: OrderDraft): Order | undefined {
    let updated: Order | undefined;
    this.orderState.update(orders => orders.map(order => {
      if (order.id !== id) {
        return order;
      }
      updated = { ...draft, id, orderNumber: order.orderNumber, createdAt: order.createdAt, items: draft.items.map(item => ({ ...item })) };
      return updated;
    }));
    return updated;
  }

  setStatus(id: string, status: OrderStatus): void {
    this.orderState.update(orders => orders.map(order => order.id === id ? { ...order, status } : order));
  }

  delete(id: string): boolean {
    if (!this.getById(id)) {
      return false;
    }
    this.orderState.update(orders => orders.filter(order => order.id !== id));
    return true;
  }
}

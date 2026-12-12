import { Injectable, computed, inject, signal } from '@angular/core';
import type { Payment, PaymentDraft, PaymentStatus } from './payment.models';
import { MOCK_TRANSACTIONS } from './payment-mock-data';

@Injectable({ providedIn: 'root' })
export class PaymentsService {
  private readonly paymentState = signal<Payment[]>(MOCK_TRANSACTIONS.map(payment => ({ ...payment })));
  readonly payments = this.paymentState.asReadonly();

  getById(id: string): Payment | undefined {
    return this.paymentState().find(payment => payment.id === id);
  }

  create(draft: PaymentDraft): Payment {
    const payment: Payment = {
      ...draft,
      id: crypto.randomUUID(),
      transactionId: `TXN-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String(Math.floor(Math.random() * 900) + 100)}`,
      createdAt: new Date().toISOString()
    };
    this.paymentState.update(payments => [payment, ...payments]);
    return payment;
  }

  update(id: string, draft: PaymentDraft): Payment | undefined {
    let updated: Payment | undefined;
    this.paymentState.update(payments => payments.map(payment => {
      if (payment.id !== id) {
        return payment;
      }
      updated = { ...draft, id, transactionId: payment.transactionId, createdAt: payment.createdAt, updatedAt: new Date().toISOString() };
      return updated;
    }));
    return updated;
  }

  delete(id: string): boolean {
    const exists = this.paymentState().some(payment => payment.id === id);
    if (!exists) {
      return false;
    }
    this.paymentState.update(payments => payments.filter(payment => payment.id !== id));
    return true;
  }

  setStatus(id: string, status: PaymentStatus): void {
    this.paymentState.update(payments => payments.map(payment => payment.id === id ? { ...payment, status } : payment));
  }

  readonly successfulPayments = computed(() => this.paymentState().filter(payment => payment.status === 'paid'));
  readonly failedPayments = computed(() => this.paymentState().filter(payment => payment.status === 'failed'));
  readonly pendingPayments = computed(() => this.paymentState().filter(payment => payment.status === 'pending'));

  computeStatus(payment: Payment): PaymentStatus {
    return payment.status;
  }
}

import { Injectable, inject, signal } from '@angular/core';
import type { Discount, DiscountDraft, DiscountStatus } from './discount.models';
import { MOCK_DISCOUNTS } from './discount-mock-data';

@Injectable({ providedIn: 'root' })
export class DiscountsService {
  private readonly discountState = signal<Discount[]>(MOCK_DISCOUNTS.map(discount => ({ ...discount })));
  readonly discounts = this.discountState.asReadonly();

  getById(id: string): Discount | undefined {
    return this.discountState().find(discount => discount.id === id);
  }

  codeExists(code: string, exceptId?: string): boolean {
    const normalizedCode = code.trim().toUpperCase();
    return this.discountState().some(discount => discount.id !== exceptId && discount.code.toUpperCase() === normalizedCode);
  }

  create(draft: DiscountDraft): Discount {
    const discount: Discount = {
      ...draft,
      id: crypto.randomUUID(),
      usedCount: 0,
      createdAt: new Date().toISOString()
    };
    this.discountState.update(discounts => [discount, ...discounts]);
    return discount;
  }

  update(id: string, draft: DiscountDraft): Discount | undefined {
    let updated: Discount | undefined;
    this.discountState.update(discounts => discounts.map(discount => {
      if (discount.id !== id) {
        return discount;
      }
      updated = { ...draft, id, usedCount: discount.usedCount, createdAt: discount.createdAt, updatedAt: new Date().toISOString() };
      return updated;
    }));
    return updated;
  }

  delete(id: string): boolean {
    const exists = this.discountState().some(discount => discount.id === id);
    if (!exists) {
      return false;
    }
    this.discountState.update(discounts => discounts.filter(discount => discount.id !== id));
    return true;
  }

  setStatus(id: string, status: DiscountStatus): void {
    this.discountState.update(discounts => discounts.map(discount => discount.id === id ? { ...discount, status } : discount));
  }

  computeStatus(discount: Discount): DiscountStatus {
    const now = new Date();
    const start = new Date(discount.startDate);
    const end = new Date(discount.endDate);
    if (discount.status === 'inactive') {
      return 'inactive';
    }
    if (now < start) {
      return 'scheduled';
    }
    if (now > end) {
      return 'expired';
    }
    return 'active';
  }
}

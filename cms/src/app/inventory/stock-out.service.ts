import { Injectable, computed, inject, signal } from '@angular/core';
import type { Product } from '../products/product.models';
import { ProductsService } from '../products/products.service';
import type { StockOutRecordInput, StockOutTransaction, TransactionStatus } from './inventory.models';

const EDITABLE_STATUSES: TransactionStatus[] = ['draft', 'pending', 'rejected'];

@Injectable({ providedIn: 'root' })
export class StockOutService {
  private readonly productsService = inject(ProductsService);
  private readonly transactions = signal<StockOutTransaction[]>([]);
  readonly stockOutTransactions = this.transactions.asReadonly();

  private buildTransaction(input: StockOutRecordInput, product: Product): StockOutTransaction {
    return {
      id: crypto.randomUUID(),
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      quantity: input.quantity,
      reference: input.reference,
      notes: input.notes,
      status: 'draft',
      createdAt: new Date().toISOString(),
      approvedAt: null
    };
  }

  record(input: StockOutRecordInput): StockOutTransaction | undefined {
    const product = this.productsService.getById(input.productId);
    if (!product || !product.inventory) {
      return undefined;
    }
    const transaction = this.buildTransaction(input, product);
    this.transactions.update(list => [transaction, ...list]);
    return transaction;
  }

  edit(id: string, input: StockOutRecordInput): StockOutTransaction | undefined {
    const transaction = this.transactions().find(t => t.id === id);
    if (!transaction || !this.canEdit(transaction.status)) {
      return undefined;
    }
    const product = this.productsService.getById(input.productId);
    if (!product) {
      return undefined;
    }
    const updated: StockOutTransaction = {
      ...transaction,
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      quantity: input.quantity,
      reference: input.reference,
      notes: input.notes,
      status: transaction.status,
      approvedAt: transaction.approvedAt
    };
    this.transactions.update(list => list.map(t => t.id === id ? updated : t));
    return updated;
  }

  approve(id: string): StockOutTransaction | undefined {
    const transaction = this.transactions().find(t => t.id === id);
    if (!transaction || transaction.status === 'approved') {
      return undefined;
    }
    const product = this.productsService.getById(transaction.productId);
    if (!product || !product.inventory) {
      return undefined;
    }
    const available = product.inventory.quantity ?? 0;
    if (transaction.quantity > available) {
      return undefined;
    }
    this.productsService.update(transaction.productId, {
      ...product,
      inventory: {
        ...product.inventory,
        quantity: available - transaction.quantity
      }
    });
    const updated: StockOutTransaction = {
      ...transaction,
      status: 'approved',
      approvedAt: new Date().toISOString()
    };
    this.transactions.update(list => list.map(t => t.id === id ? updated : t));
    return updated;
  }

  reject(id: string): StockOutTransaction | undefined {
    const transaction = this.transactions().find(t => t.id === id);
    if (!transaction || transaction.status === 'approved' || !EDITABLE_STATUSES.includes(transaction.status as TransactionStatus)) {
      return undefined;
    }
    const updated: StockOutTransaction = {
      ...transaction,
      status: 'rejected',
      approvedAt: null
    };
    this.transactions.update(list => list.map(t => t.id === id ? updated : t));
    return updated;
  }

  submitForApproval(id: string): StockOutTransaction | undefined {
    const transaction = this.transactions().find(t => t.id === id);
    if (!transaction || transaction.status === 'approved' || transaction.status === 'pending') {
      return undefined;
    }
    const updated: StockOutTransaction = {
      ...transaction,
      status: 'pending',
      approvedAt: null
    };
    this.transactions.update(list => list.map(t => t.id === id ? updated : t));
    return updated;
  }

  reopen(id: string): StockOutTransaction | undefined {
    const transaction = this.transactions().find(t => t.id === id);
    if (!transaction || transaction.status === 'approved' || transaction.status === 'draft') {
      return undefined;
    }
    const updated: StockOutTransaction = {
      ...transaction,
      status: 'draft',
      approvedAt: null
    };
    this.transactions.update(list => list.map(t => t.id === id ? updated : t));
    return updated;
  }

  canEdit(status: TransactionStatus): boolean {
    return EDITABLE_STATUSES.includes(status);
  }

  readonly totalTransactions = computed(() => this.transactions().length);
  readonly draftTransactions = computed(() => this.transactions().filter(t => t.status === 'draft').length);
  readonly pendingTransactions = computed(() => this.transactions().filter(t => t.status === 'pending').length);
  readonly rejectedTransactions = computed(() => this.transactions().filter(t => t.status === 'rejected').length);
  readonly approvedTransactions = computed(() => this.transactions().filter(t => t.status === 'approved').length);
}

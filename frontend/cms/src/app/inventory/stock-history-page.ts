import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LucideArrowDownToLine, LucideArrowUpFromLine, LucideClock, LucideFilter, LucideSearch, LucidePackagePlus, LucidePackageMinus } from '@lucide/angular';
import { AdminLanguageService } from '../admin-language.service';
import { ProductsService } from '../products/products.service';
import { StockInService } from './stock-in.service';
import { StockOutService } from './stock-out.service';
import { inventoryText, type InventoryCopyKey } from './inventory-overview.copy';
import type { StockInTransaction, StockOutTransaction, TransactionStatus } from './inventory.models';

interface HistoryRow {
  id: string;
  productId: string;
  type: 'stock-in' | 'stock-out';
  date: string;
  product: string;
  sku: string;
  quantity: number;
  reference: string | null;
  status: TransactionStatus;
  createdAt: string;
}

@Component({
	selector: 'app-stock-history-page',
	standalone: true,
	imports: [CommonModule, FormsModule, RouterLink, LucideClock, LucideSearch],
	templateUrl: './stock-history-page.html',
	styleUrl: './stock-history-page.css'
})
export class StockHistoryPage {
	private readonly productsService = inject(ProductsService);
	protected readonly stockInService = inject(StockInService);
	protected readonly stockOutService = inject(StockOutService);
	protected readonly i18n = inject(AdminLanguageService);

	protected readonly typeFilter = signal<'all' | 'stock-in' | 'stock-out'>('all');
	protected readonly statusFilter = signal<TransactionStatus | 'all'>('all');
	protected readonly productFilter = signal<string>('');
	protected readonly searchTerm = signal<string>('');
	protected readonly dateFrom = signal<string>('');
	protected readonly dateTo = signal<string>('');
	protected readonly page = signal(1);
	protected readonly pageSize = 15;

	protected readonly stockInTransactions = this.stockInService.stockInTransactions;
	protected readonly stockOutTransactions = this.stockOutService.stockOutTransactions;

	protected readonly allTransactions = computed<HistoryRow[]>(() => {
		const ins = this.stockInTransactions().map(t => {
			const product = this.productsService.getById(t.productId);
			return {
				id: t.id,
				productId: t.productId,
				type: 'stock-in' as const,
				date: t.createdAt,
				product: t.productName,
				sku: t.sku,
				quantity: t.quantity,
				reference: t.reference,
				status: t.status,
				createdAt: t.createdAt
			};
		});
		const outs = this.stockOutTransactions().map(t => {
			const product = this.productsService.getById(t.productId);
			return {
				id: t.id,
				productId: t.productId,
				type: 'stock-out' as const,
				date: t.createdAt,
				product: t.productName,
				sku: t.sku,
				quantity: t.quantity,
				reference: t.reference,
				status: t.status,
				createdAt: t.createdAt
			};
		});
		return [...ins, ...outs].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
	});

	protected readonly filteredTransactions = computed<HistoryRow[]>(() => {
		let list = this.allTransactions();

		if (this.typeFilter() !== 'all') {
			list = list.filter(t => t.type === this.typeFilter());
		}
		if (this.statusFilter() !== 'all') {
			list = list.filter(t => t.status === this.statusFilter());
		}
		if (this.productFilter()) {
			const p = this.productFilter();
			list = list.filter(t => t.productId === p);
		}
		const search = this.searchTerm().toLowerCase();
		if (search) {
			list = list.filter(t =>
				t.product.toLowerCase().includes(search) ||
				t.sku.toLowerCase().includes(search) ||
				(t.reference ?? '').toLowerCase().includes(search)
			);
		}
		if (this.dateFrom()) {
			list = list.filter(t => t.createdAt >= this.dateFrom()!);
		}
		if (this.dateTo()) {
			list = list.filter(t => t.createdAt <= this.dateTo()!);
		}
		return list;
	});

	protected readonly paginatedTransactions = computed<HistoryRow[]>(() => {
		const list = this.filteredTransactions();
		const start = (this.page() - 1) * this.pageSize;
		return list.slice(start, start + this.pageSize);
	});

	protected readonly totalPages = computed(() => Math.ceil(this.filteredTransactions().length / this.pageSize));
	protected readonly products = this.productsService.products;

	protected text(key: InventoryCopyKey): string {
		return inventoryText(this.i18n.language(), key);
	}

	protected formatDate(value: string): string {
		const locale = { en: 'en-US', fa: 'fa-IR', de: 'de-DE', ar: 'ar-SA' }[this.i18n.language()];
		return new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(value));
	}

	protected formatDateShort(value: string): string {
		return value.slice(0, 10);
	}

	protected formatNumber(value: number | null): string {
		if (value === null) {
			return this.text('notTracked');
		}
		const locale = { en: 'en-US', fa: 'fa-IR', de: 'de-DE', ar: 'ar-SA' }[this.i18n.language()];
		return new Intl.NumberFormat(locale).format(value);
	}

	protected statusLabel(status: TransactionStatus): string {
		const labels: Record<TransactionStatus, InventoryCopyKey> = {
			draft: 'statusDraft',
			pending: 'statusPending',
			rejected: 'statusRejected',
			approved: 'statusApproved'
		};
		return this.text(labels[status]);
	}

	protected statusBadgeClass(status: TransactionStatus): string {
		return `status-${status}`;
	}

	protected typeLabel(type: 'stock-in' | 'stock-out'): string {
		return type === 'stock-in' ? this.text('stockInTitle') : this.text('stockOutTitle');
	}

	protected typeBadgeClass(type: 'stock-in' | 'stock-out'): string {
		return `type-${type}`;
	}

	protected productOptions = computed(() => {
		const ids = new Set<string>();
		this.allTransactions().forEach(t => ids.add(t.productId));
		return this.products().filter(p => ids.has(p.id));
	});

	protected isApproved(status: TransactionStatus): boolean {
		return status === 'approved';
	}

	protected setTypeFilter(type: 'all' | 'stock-in' | 'stock-out'): void {
		this.typeFilter.set(type);
		this.page.set(1);
	}

	protected setStatusFilter(status: TransactionStatus | 'all'): void {
		this.statusFilter.set(status);
		this.page.set(1);
	}

	protected setProductFilter(id: string): void {
		this.productFilter.set(id);
		this.page.set(1);
	}

	protected setDateFrom(value: string): void {
		this.dateFrom.set(value);
		this.page.set(1);
	}

	protected setDateTo(value: string): void {
		this.dateTo.set(value);
		this.page.set(1);
	}

	protected setSearch(term: string): void {
		this.searchTerm.set(term);
		this.page.set(1);
	}

	protected clearFilters(): void {
		this.typeFilter.set('all');
		this.statusFilter.set('all');
		this.productFilter.set('');
		this.searchTerm.set('');
		this.dateFrom.set('');
		this.dateTo.set('');
		this.page.set(1);
	}

	protected goToPage(p: number): void {
		if (p >= 1 && p <= this.totalPages()) {
			this.page.set(p);
		}
	}

	protected trackByTransaction(_index: number, row: HistoryRow): string {
		return row.id;
	}
}

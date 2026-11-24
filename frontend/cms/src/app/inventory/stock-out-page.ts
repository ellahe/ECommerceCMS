import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LucideArrowDownToLine, LucideCheckCircle, LucideEdit, LucidePackageMinus, LucidePlay, LucideRefreshCcw, LucideSave, LucideX, LucideClock } from '@lucide/angular';
import { AdminLanguageService } from '../admin-language.service';
import { NotificationService } from '../access-control/services/notification.service';
import { ProductsService } from '../products/products.service';
import { StockOutService } from './stock-out.service';
import { inventoryText, type InventoryCopyKey } from './inventory-overview.copy';
import type { StockOutTransaction, TransactionStatus } from './inventory.models';

interface StockOutFormControls {
  productId: FormControl<string>;
  quantity: FormControl<number>;
  reference: FormControl<string>;
  notes: FormControl<string>;
}

@Component({
	selector: 'app-stock-out-page',
	standalone: true,
	imports: [ReactiveFormsModule, RouterLink, LucideArrowDownToLine, LucideCheckCircle, LucideEdit, LucidePackageMinus, LucidePlay, LucideRefreshCcw, LucideSave, LucideX, LucideClock],
	templateUrl: './stock-out-page.html',
	styleUrl: './stock-out-page.css'
})
export class StockOutPage {
	private readonly formBuilder = inject(FormBuilder);
	private readonly productsService = inject(ProductsService);
	private readonly stockOutService = inject(StockOutService);
	private readonly notifications = inject(NotificationService);
	protected readonly i18n = inject(AdminLanguageService);

	protected readonly submitted = signal(false);
	protected readonly editingId = signal<string | null>(null);
	protected readonly statusFilter = signal<TransactionStatus | 'all'>('all');
	protected readonly products = this.productsService.products;
	protected readonly trackableProducts = computed(() => this.products().filter(product => product.inventory !== null));
	protected readonly transactions = this.stockOutService.stockOutTransactions;

	protected readonly filteredTransactions = computed(() => {
		const list = this.transactions();
		if (this.statusFilter() === 'all') {
			return list;
		}
		return list.filter(transaction => transaction.status === this.statusFilter());
	});

	protected readonly editingTransaction = computed(() => {
		const id = this.editingId();
		if (!id) {
			return null;
		}
		return this.transactions().find(transaction => transaction.id === id) ?? null;
	});

	protected readonly form: FormGroup<StockOutFormControls> = this.formBuilder.group<StockOutFormControls>({
		productId: this.formBuilder.nonNullable.control('', Validators.required),
		quantity: this.formBuilder.nonNullable.control(1, [Validators.required, Validators.min(1)]),
		reference: this.formBuilder.nonNullable.control(''),
		notes: this.formBuilder.nonNullable.control('')
	});

	protected text(key: InventoryCopyKey): string {
		return inventoryText(this.i18n.language(), key);
	}

	protected formatNumber(value: number | null): string {
		if (value === null) {
			return this.text('notTracked');
		}
		const locale = { en: 'en-US', fa: 'fa-IR', de: 'de-DE', ar: 'ar-SA' }[this.i18n.language()];
		return new Intl.NumberFormat(locale).format(value);
	}

	protected formatDate(value: string): string {
		const locale = { en: 'en-US', fa: 'fa-IR', de: 'de-DE', ar: 'ar-SA' }[this.i18n.language()];
		return new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(value));
	}

	protected productLabel(productId: string): string {
		const product = this.productsService.getById(productId);
		return product ? `${product.name} · ${product.sku}` : '';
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

	protected availableQuantity(productId: string): number {
		const product = this.productsService.getById(productId);
		return product?.inventory?.quantity ?? 0;
	}

	protected hasError(control: keyof StockOutFormControls, error: string): boolean {
		const field = this.form.controls[control];
		return field.hasError(error) && (field.touched || this.submitted());
	}

	protected canEdit(status: TransactionStatus): boolean {
		return this.stockOutService.canEdit(status);
	}

	protected isEditing(): boolean {
		return this.editingId() !== null;
	}

	protected startEdit(transaction: StockOutTransaction): void {
		if (!this.canEdit(transaction.status)) {
			return;
		}
		this.editingId.set(transaction.id);
		this.form.controls.productId.setValue(transaction.productId);
		this.form.controls.quantity.setValue(transaction.quantity);
		this.form.controls.reference.setValue(transaction.reference ?? '');
		this.form.controls.notes.setValue(transaction.notes ?? '');
		this.submitted.set(false);
	}

	protected cancelEdit(): void {
		this.editingId.set(null);
		this.form.controls.productId.setValue('');
		this.form.controls.quantity.setValue(1);
		this.form.controls.reference.setValue('');
		this.form.controls.notes.setValue('');
		this.submitted.set(false);
	}

	protected submit(): void {
		this.submitted.set(true);
		this.form.markAllAsTouched();
		if (this.form.invalid) {
			return;
		}

		const values = this.form.getRawValue();
		const product = this.productsService.getById(values.productId);
		const available = product?.inventory?.quantity ?? 0;
		if (values.quantity > available) {
			this.form.controls.quantity.setErrors({ ...this.form.controls.quantity.errors, max: true });
			this.notifications.error(this.text('stockOutError'));
			return;
		}

		const editing = this.editingTransaction();
		let result;

		if (editing) {
			result = this.stockOutService.edit(editing.id, {
				productId: values.productId,
				quantity: values.quantity,
				reference: values.reference.trim() || null,
				notes: values.notes.trim() || null
			});
		} else {
			result = this.stockOutService.record({
				productId: values.productId,
				quantity: values.quantity,
				reference: values.reference.trim() || null,
				notes: values.notes.trim() || null
			});
		}

		if (result) {
			this.notifications.success(editing ? `${this.text('transactionUpdated')}: ${result.productName}` : `${this.text('stockOutRecorded')}: ${result.productName}`);
			this.cancelEdit();
		} else {
			this.notifications.error(this.text('stockOutError'));
		}
	}

	protected approveTransaction(id: string): void {
		const result = this.stockOutService.approve(id);
		if (result) {
			this.notifications.success(`${this.text('transactionApproved')}: ${result.productName}`);
			if (this.editingId() === id) {
				this.cancelEdit();
			}
		} else {
			this.notifications.error(this.text('transactionEditLocked'));
		}
	}

	protected rejectTransaction(id: string): void {
		const result = this.stockOutService.reject(id);
		if (result) {
			this.notifications.success(`${this.text('transactionRejected')}: ${result.productName}`);
			if (this.editingId() === id) {
				this.cancelEdit();
			}
		} else {
			this.notifications.error(this.text('transactionEditLocked'));
		}
	}

	protected submitForApproval(id: string): void {
		const result = this.stockOutService.submitForApproval(id);
		if (result) {
			this.notifications.success(`${this.text('transactionSubmitted')}: ${result.productName}`);
		} else {
			this.notifications.error(this.text('transactionEditLocked'));
		}
	}

	protected reopenTransaction(id: string): void {
		const result = this.stockOutService.reopen(id);
		if (result) {
			this.notifications.success(`${this.text('transactionReopened')}: ${result.productName}`);
		} else {
			this.notifications.error(this.text('transactionEditLocked'));
		}
	}

	protected setStatusFilter(status: TransactionStatus | 'all'): void {
		this.statusFilter.set(status);
	}

	protected trackByTransaction(_index: number, transaction: StockOutTransaction): string {
		return transaction.id;
	}
}

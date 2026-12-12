import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LucideArrowDownToLine, LucideCheckCircle, LucideEdit, LucidePackagePlus, LucidePlay, LucideRefreshCcw, LucideSave, LucideX, LucideClock } from '@lucide/angular';
import { AdminLanguageService } from '../admin-language.service';
import { NotificationService } from '../access-control/services/notification.service';
import { ProductsService } from '../products/products.service';
import { StockInService } from './stock-in.service';
import { inventoryText, type InventoryCopyKey } from './inventory-overview.copy';
import type { StockInTransaction, TransactionStatus } from './inventory.models';

interface StockInFormControls {
  productId: FormControl<string>;
  quantity: FormControl<number>;
  unitCost: FormControl<number | null>;
  reference: FormControl<string>;
  notes: FormControl<string>;
}

@Component({
	selector: 'app-stock-in-page',
	standalone: true,
	imports: [ReactiveFormsModule, RouterLink, LucideArrowDownToLine, LucideCheckCircle, LucideEdit, LucidePackagePlus, LucidePlay, LucideRefreshCcw, LucideSave, LucideX, LucideClock],
	templateUrl: './stock-in-page.html',
	styleUrl: './stock-in-page.css'
})
export class StockInPage {
	private readonly formBuilder = inject(FormBuilder);
	private readonly productsService = inject(ProductsService);
	private readonly stockInService = inject(StockInService);
	private readonly notifications = inject(NotificationService);
	protected readonly i18n = inject(AdminLanguageService);

	protected readonly submitted = signal(false);
	protected readonly editingId = signal<string | null>(null);
	protected readonly statusFilter = signal<TransactionStatus | 'all'>('all');
	protected readonly products = this.productsService.products;
	protected readonly trackableProducts = computed(() => this.products().filter(product => product.inventory !== null));
	protected readonly transactions = this.stockInService.stockInTransactions;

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

	protected readonly form: FormGroup<StockInFormControls> = this.formBuilder.group<StockInFormControls>({
		productId: this.formBuilder.nonNullable.control('', Validators.required),
		quantity: this.formBuilder.nonNullable.control(1, [Validators.required, Validators.min(1)]),
		unitCost: this.formBuilder.nonNullable.control<number | null>(null, Validators.min(0)),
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

	protected hasError(control: keyof StockInFormControls, error: string): boolean {
		const field = this.form.controls[control];
		return field.hasError(error) && (field.touched || this.submitted());
	}

	protected canEdit(status: TransactionStatus): boolean {
		return this.stockInService.canEdit(status);
	}

	protected isEditing(): boolean {
		return this.editingId() !== null;
	}

	protected startEdit(transaction: StockInTransaction): void {
		if (!this.canEdit(transaction.status)) {
			return;
		}
		this.editingId.set(transaction.id);
		this.form.controls.productId.setValue(transaction.productId);
		this.form.controls.quantity.setValue(transaction.quantity);
		this.form.controls.unitCost.setValue(transaction.unitCost);
		this.form.controls.reference.setValue(transaction.reference ?? '');
		this.form.controls.notes.setValue(transaction.notes ?? '');
		this.submitted.set(false);
	}

	protected cancelEdit(): void {
		this.editingId.set(null);
		this.form.controls.productId.setValue('');
		this.form.controls.quantity.setValue(1);
		this.form.controls.unitCost.setValue(null);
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
		const editing = this.editingTransaction();
		let result;

		if (editing) {
			result = this.stockInService.edit(editing.id, {
				productId: values.productId,
				quantity: values.quantity,
				unitCost: values.unitCost,
				reference: values.reference.trim() || null,
				notes: values.notes.trim() || null
			});
		} else {
			result = this.stockInService.record({
				productId: values.productId,
				quantity: values.quantity,
				unitCost: values.unitCost,
				reference: values.reference.trim() || null,
				notes: values.notes.trim() || null
			});
		}

		if (result) {
			this.notifications.success(editing ? `${this.text('transactionUpdated')}: ${result.productName}` : `${this.text('stockInRecorded')}: ${result.productName}`);
			this.cancelEdit();
		} else {
			this.notifications.error(this.text('stockInError'));
		}
	}

	protected approveTransaction(id: string): void {
		const result = this.stockInService.approve(id);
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
		const result = this.stockInService.reject(id);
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
		const result = this.stockInService.submitForApproval(id);
		if (result) {
			this.notifications.success(`${this.text('transactionSubmitted')}: ${result.productName}`);
		} else {
			this.notifications.error(this.text('transactionEditLocked'));
		}
	}

	protected reopenTransaction(id: string): void {
		const result = this.stockInService.reopen(id);
		if (result) {
			this.notifications.success(`${this.text('transactionReopened')}: ${result.productName}`);
		} else {
			this.notifications.error(this.text('transactionEditLocked'));
		}
	}

	protected setStatusFilter(status: TransactionStatus | 'all'): void {
		this.statusFilter.set(status);
	}

	protected trackByTransaction(_index: number, transaction: StockInTransaction): string {
		return transaction.id;
	}
}

import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LucideSearch, LucideCreditCard, LucideTrash2, LucideEye } from '@lucide/angular';
import { AdminLanguageService } from '../admin-language.service';
import { ConfirmDialog } from '../access-control/shared/components/confirm-dialog';
import { HasPermissionDirective } from '../access-control/directives/has-permission.directive';
import { NotificationService } from '../access-control/services/notification.service';
import { PermissionService } from '../access-control/services/permission.service';
import { PaymentsService } from './payments.service';
import { paymentsText, type PaymentsCopyKey } from './payments.copy';
import type { Payment, PaymentStatus, PaymentMethod, PaymentGateway } from './payment.models';
import type { CurrencyCode } from '../products/product.models';

@Component({
  selector: 'app-payment-list-page',
  standalone: true,
  imports: [RouterLink, HasPermissionDirective, ConfirmDialog, LucideSearch, LucideCreditCard, LucideTrash2, LucideEye],
  templateUrl: './payment-list-page.html',
  styleUrl: './payment-list-page.css'
})
export class PaymentListPage {
  protected readonly i18n = inject(AdminLanguageService);
  protected readonly paymentsService = inject(PaymentsService);
  private readonly route = inject(ActivatedRoute);
  private readonly notifications = inject(NotificationService);
  private readonly permissions = inject(PermissionService);

  protected readonly payments = this.paymentsService.payments;
  protected readonly searchTerm = signal('');
  protected readonly statusFilter = signal<'all' | PaymentStatus>(this.initialStatusFilter());
  protected readonly methodFilter = signal<'all' | PaymentMethod>('all');
  protected readonly gatewayFilter = signal<'all' | PaymentGateway>('all');
  protected readonly page = signal(1);
  protected readonly pageSize = 6;
  protected readonly selectedPayment = signal<Payment | null>(null);
  protected readonly pendingDelete = signal<Payment | null>(null);

  protected readonly canDelete = computed(() => this.permissions.hasPermission('Payments.Manage'));

  protected readonly filteredPayments = computed(() => {
    const search = this.searchTerm().trim().toLocaleLowerCase();
    const status = this.statusFilter();
    const method = this.methodFilter();
    const gateway = this.gatewayFilter();
    const routeStatus = this.route.snapshot.data['paymentStatus'] as PaymentStatus | undefined;

    return this.payments().filter(payment => {
      const matchesSearch = !search ||
        payment.transactionId.toLocaleLowerCase().includes(search) ||
        payment.customerName.toLocaleLowerCase().includes(search) ||
        payment.orderId.toLocaleLowerCase().includes(search);
      const matchesStatus = status === 'all' || payment.status === status;
      const matchesMethod = method === 'all' || payment.method === method;
      const matchesGateway = gateway === 'all' || payment.gateway === gateway;
      const matchesRouteStatus = routeStatus === undefined || payment.status === routeStatus;
      return matchesSearch && matchesStatus && matchesMethod && matchesGateway && matchesRouteStatus;
    });
  });

  protected readonly totalPages = computed(() => Math.max(1, Math.ceil(this.filteredPayments().length / this.pageSize)));
  protected readonly visiblePayments = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.filteredPayments().slice(start, start + this.pageSize);
  });
  protected readonly firstVisible = computed(() => this.filteredPayments().length ? (this.page() - 1) * this.pageSize + 1 : 0);
  protected readonly lastVisible = computed(() => Math.min(this.page() * this.pageSize, this.filteredPayments().length));

  protected text(key: PaymentsCopyKey): string {
    return paymentsText(this.i18n.language(), key);
  }

  protected formatDate(value: string): string {
    const locale = { en: 'en-US', fa: 'fa-IR', de: 'de-DE', ar: 'ar-SA' }[this.i18n.language()];
    return new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(value));
  }

  protected formatMoney(value: number, currency: CurrencyCode): string {
    const locale = { en: 'en-US', fa: 'fa-IR', de: 'de-DE', ar: 'ar-SA' }[this.i18n.language()];
    return `${new Intl.NumberFormat(locale).format(value)}`;
  }

  protected methodLabel(method: PaymentMethod): string {
    const key = method.replace(/-\w/g, m => m[1].toUpperCase()) as PaymentsCopyKey;
    return this.text(key);
  }

  protected gatewayLabel(gateway: PaymentGateway): string {
    const key = gateway.replace(/-\w/g, m => m[1].toUpperCase()) as PaymentsCopyKey;
    return this.text(key);
  }

  protected paymentStatusLabel(status: PaymentStatus): string {
    return this.text(status);
  }

  protected updateSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
    this.page.set(1);
  }

  protected updateStatusFilter(event: Event): void {
    this.statusFilter.set((event.target as HTMLSelectElement).value as 'all' | PaymentStatus);
    this.page.set(1);
  }

  protected updateMethodFilter(event: Event): void {
    this.methodFilter.set((event.target as HTMLSelectElement).value as 'all' | PaymentMethod);
    this.page.set(1);
  }

  protected updateGatewayFilter(event: Event): void {
    this.gatewayFilter.set((event.target as HTMLSelectElement).value as 'all' | PaymentGateway);
    this.page.set(1);
  }

  protected clearFilters(): void {
    this.searchTerm.set('');
    this.statusFilter.set('all');
    this.methodFilter.set('all');
    this.gatewayFilter.set('all');
    this.page.set(1);
  }

  protected goToPage(page: number): void {
    this.page.set(Math.min(Math.max(page, 1), this.totalPages()));
  }

  protected confirmDeletePayment(payment: Payment): void {
    this.pendingDelete.set(payment);
  }

  protected deletePayment(): void {
    const payment = this.pendingDelete();
    if (!payment) {
      return;
    }
    const success = this.paymentsService.delete(payment.id);
    this.pendingDelete.set(null);
    if (success) {
      this.notifications.success(this.text('paymentDeleted'));
      this.goToPage(this.page());
    }
  }

  protected viewPayment(payment: Payment): void {
    this.selectedPayment.set(payment);
  }

  protected closeDetails(): void {
    this.selectedPayment.set(null);
  }

  private initialStatusFilter(): 'all' | PaymentStatus {
    const status = this.route.snapshot.data['paymentStatus'] as PaymentStatus | undefined;
    return status ?? 'all';
  }
}

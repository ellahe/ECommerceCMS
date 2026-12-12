import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LucideEye, LucidePackage, LucidePencil, LucidePlus, LucideSearch, LucideTrash2 } from '@lucide/angular';
import { AdminLanguageService } from '../admin-language.service';
import { HasPermissionDirective } from '../access-control/directives/has-permission.directive';
import { ConfirmDialog } from '../access-control/shared/components/confirm-dialog';
import { NotificationService } from '../access-control/services/notification.service';
import { PermissionService } from '../access-control/services/permission.service';
import { OrdersService } from './orders.service';
import { ordersText, type OrdersCopyKey } from './orders-page.copy';
import type { Order, OrderStatus, PaymentStatus } from './order.models';
import type { CurrencyCode } from '../products/product.models';

@Component({
  selector: 'app-orders-list-page',
  standalone: true,
  imports: [RouterLink, HasPermissionDirective, ConfirmDialog, LucideEye, LucidePackage, LucidePencil, LucidePlus, LucideSearch, LucideTrash2],
  templateUrl: './orders-list-page.html',
  styleUrl: './orders-list-page.css'
})
export class OrdersListPage {
  protected readonly i18n = inject(AdminLanguageService);
  private readonly route = inject(ActivatedRoute);
  private readonly ordersService = inject(OrdersService);
  private readonly notifications = inject(NotificationService);
  private readonly permissions = inject(PermissionService);

  protected readonly searchTerm = signal('');
  protected readonly statusFilter = signal<'all' | OrderStatus>(this.initialStatusFilter());
  protected readonly paymentFilter = signal<'all' | PaymentStatus>('all');
  protected readonly page = signal(1);
  protected readonly pageSize = 6;
  protected readonly selectedOrder = signal<Order | null>(null);
  protected readonly pendingDelete = signal<Order | null>(null);
  protected readonly orders = this.ordersService.orders;

  protected readonly filteredOrders = computed(() => {
    const search = this.searchTerm().trim().toLocaleLowerCase();
    const status = this.statusFilter();
    const paymentStatus = this.paymentFilter();
    return this.orders().filter(order => {
      const matchesSearch = !search || order.orderNumber.toLocaleLowerCase().includes(search) || order.customerName.toLocaleLowerCase().includes(search) || order.email.toLocaleLowerCase().includes(search);
      const matchesStatus = status === 'all' || order.status === status;
      const matchesPayment = paymentStatus === 'all' || order.paymentStatus === paymentStatus;
      return matchesSearch && matchesStatus && matchesPayment;
    });
  });
  protected readonly totalPages = computed(() => Math.max(1, Math.ceil(this.filteredOrders().length / this.pageSize)));
  protected readonly visibleOrders = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.filteredOrders().slice(start, start + this.pageSize);
  });
  protected readonly firstVisible = computed(() => this.filteredOrders().length ? (this.page() - 1) * this.pageSize + 1 : 0);
  protected readonly lastVisible = computed(() => Math.min(this.page() * this.pageSize, this.filteredOrders().length));

  protected text(key: OrdersCopyKey): string {
    return ordersText(this.i18n.language(), key);
  }

  protected formatDate(value: string): string {
    const locale = { en: 'en-US', fa: 'fa-IR', de: 'de-DE', ar: 'ar-SA' }[this.i18n.language()];
    return new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(value));
  }

  protected formatMoney(value: number, currency: Order['currency']): string {
    const locale = { en: 'en-US', fa: 'fa-IR', de: 'de-DE', ar: 'ar-SA' }[this.i18n.language()];
    const currencyName: Record<CurrencyCode, OrdersCopyKey> = { IRR: 'selectCurrency', USD: 'selectCurrency', EUR: 'selectCurrency' };
    return `${new Intl.NumberFormat(locale).format(value)} ${this.text(currencyName[currency])}`;
  }

  protected orderStatusLabel(status: OrderStatus): string {
    return this.text(status);
  }

  protected paymentStatusLabel(status: PaymentStatus): string {
    return this.text(status);
  }

  protected itemCount(order: Order): number {
    return order.items.reduce((sum, item) => sum + item.quantity, 0);
  }

  protected canEditOrders(): boolean {
    return this.permissions.hasPermission('Orders.Edit');
  }

  protected updateSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
    this.page.set(1);
  }

  protected updateStatusFilter(event: Event): void {
    this.statusFilter.set((event.target as HTMLSelectElement).value as 'all' | OrderStatus);
    this.page.set(1);
  }

  protected updatePaymentFilter(event: Event): void {
    this.paymentFilter.set((event.target as HTMLSelectElement).value as 'all' | PaymentStatus);
    this.page.set(1);
  }

  protected clearFilters(): void {
    this.searchTerm.set('');
    this.statusFilter.set('all');
    this.paymentFilter.set('all');
    this.page.set(1);
  }

  protected goToPage(page: number): void {
    this.page.set(Math.min(Math.max(page, 1), this.totalPages()));
  }

  protected updateStatus(order: Order, event: Event): void {
    this.ordersService.setStatus(order.id, (event.target as HTMLSelectElement).value as OrderStatus);
    this.notifications.success(this.text('statusUpdated'));
  }

  protected confirmDelete(): void {
    const order = this.pendingDelete();
    if (!order) {
      return;
    }
    this.ordersService.delete(order.id);
    this.pendingDelete.set(null);
    this.selectedOrder.set(null);
    this.goToPage(this.page());
    this.notifications.success(this.text('orderDeleted'));
  }

  private initialStatusFilter(): 'all' | OrderStatus {
    const status = this.route.snapshot.data['statusFilter'] as OrderStatus | undefined;
    return status ?? 'all';
  }
}

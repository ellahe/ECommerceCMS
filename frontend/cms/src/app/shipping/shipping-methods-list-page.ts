import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucidePencil, LucidePlus, LucidePower, LucideSearch, LucideTrash2, LucideTruck } from '@lucide/angular';
import { AdminLanguageService } from '../admin-language.service';
import { ConfirmDialog } from '../access-control/shared/components/confirm-dialog';
import { HasPermissionDirective } from '../access-control/directives/has-permission.directive';
import { NotificationService } from '../access-control/services/notification.service';
import type { ShippingMethod, ShippingMethodStatusFilter } from './shipping-method.models';
import { SHIPPING_METHODS_COPY, type ShippingMethodsCopyKey } from './shipping-methods.copy';
import { ShippingMethodsService } from './shipping-methods.service';

@Component({
  selector: 'app-shipping-methods-list-page',
  standalone: true,
  imports: [RouterLink, HasPermissionDirective, ConfirmDialog, LucidePlus, LucideSearch, LucidePencil, LucidePower, LucideTrash2, LucideTruck],
  templateUrl: './shipping-methods-list-page.html',
  styleUrl: './shipping-methods-list-page.css'
})
export class ShippingMethodsListPage {
  protected readonly i18n = inject(AdminLanguageService);
  protected readonly methodsService = inject(ShippingMethodsService);
  private readonly notifications = inject(NotificationService);

  protected readonly methods = this.methodsService.methods;
  protected readonly searchTerm = signal('');
  protected readonly statusFilter = signal<ShippingMethodStatusFilter>('all');
  protected readonly page = signal(1);
  protected readonly pageSize = 6;
  protected readonly pendingDelete = signal<ShippingMethod | null>(null);

  protected readonly filteredMethods = computed(() => {
    const search = this.searchTerm().trim().toLocaleLowerCase();
    const status = this.statusFilter();
    return this.methods().filter(method => {
      const matchesSearch = !search ||
        method.name.toLocaleLowerCase().includes(search) ||
        (method.description ?? '').toLocaleLowerCase().includes(search) ||
        method.estimatedDeliveryTime.toLocaleLowerCase().includes(search);
      const matchesStatus = status === 'all' || (status === 'active' ? method.isActive : !method.isActive);
      return matchesSearch && matchesStatus;
    });
  });

  protected readonly hasActiveFilters = computed(() =>
    this.searchTerm() !== '' || this.statusFilter() !== 'all'
  );

  protected readonly totalPages = computed(() => Math.max(1, Math.ceil(this.filteredMethods().length / this.pageSize)));
  protected readonly visibleMethods = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.filteredMethods().slice(start, start + this.pageSize);
  });
  protected readonly firstVisible = computed(() => this.filteredMethods().length ? (this.page() - 1) * this.pageSize + 1 : 0);
  protected readonly lastVisible = computed(() => Math.min(this.page() * this.pageSize, this.filteredMethods().length));

  protected text(key: ShippingMethodsCopyKey): string {
    return SHIPPING_METHODS_COPY[this.i18n.language()][key];
  }

  protected formatCost(cost: number): string {
    if (cost === 0) {
      return this.text('free');
    }
    const locale = { en: 'en-US', fa: 'fa-IR', de: 'de-DE', ar: 'ar-SA' }[this.i18n.language()];
    return `${new Intl.NumberFormat(locale).format(cost)} ${this.text('currencyToman')}`;
  }

  protected updateSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
    this.page.set(1);
  }

  protected updateStatusFilter(event: Event): void {
    this.statusFilter.set((event.target as HTMLSelectElement).value as ShippingMethodStatusFilter);
    this.page.set(1);
  }

  protected clearFilters(): void {
    this.searchTerm.set('');
    this.statusFilter.set('all');
    this.page.set(1);
  }

  protected goToPage(page: number): void {
    this.page.set(Math.min(Math.max(page, 1), this.totalPages()));
  }

  protected toggleStatus(method: ShippingMethod): void {
    const nextActive = !method.isActive;
    this.methodsService.setActive(method.id, nextActive);
    this.notifications.success(this.text(nextActive ? 'activated' : 'deactivated'));
  }

  protected confirmDeleteMethod(method: ShippingMethod): void {
    this.pendingDelete.set(method);
  }

  protected deleteMethod(): void {
    const method = this.pendingDelete();
    if (!method) {
      return;
    }
    const success = this.methodsService.delete(method.id);
    this.pendingDelete.set(null);
    if (success) {
      this.notifications.success(this.text('deleted'));
      this.page.set(Math.min(this.page(), this.totalPages()));
    }
  }
}

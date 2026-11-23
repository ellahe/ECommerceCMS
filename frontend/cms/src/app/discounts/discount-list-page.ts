import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LucidePlus, LucideSearch, LucidePencil, LucideTrash2, LucideTag, LucideClock } from '@lucide/angular';
import { AdminLanguageService } from '../admin-language.service';
import { ConfirmDialog } from '../access-control/shared/components/confirm-dialog';
import { HasPermissionDirective } from '../access-control/directives/has-permission.directive';
import { NotificationService } from '../access-control/services/notification.service';
import { PermissionService } from '../access-control/services/permission.service';
import { DISCOUNTS_COPY, type DiscountsCopyKey } from './discounts.copy';
import { DiscountsService } from './discounts.service';
import type { Discount, DiscountStatus, DiscountScope, DiscountType } from './discount.models';

@Component({
  selector: 'app-discount-list-page',
  standalone: true,
  imports: [RouterLink, HasPermissionDirective, ConfirmDialog, LucidePlus, LucideSearch, LucidePencil, LucideTrash2, LucideTag, LucideClock],
  templateUrl: './discount-list-page.html',
  styleUrl: './discount-list-page.css'
})
export class DiscountListPage {
  protected readonly i18n = inject(AdminLanguageService);
  protected readonly discountsService = inject(DiscountsService);
  private readonly route = inject(ActivatedRoute);
  private readonly notifications = inject(NotificationService);
  private readonly permissions = inject(PermissionService);

  protected readonly discounts = this.discountsService.discounts;
  protected readonly searchTerm = signal('');
  protected readonly statusFilter = signal<'all' | DiscountStatus>('all');
  protected readonly scopeFilter = signal<'all' | DiscountScope>(this.initialScopeFilter());
  protected readonly page = signal(1);
  protected readonly pageSize = 6;
  protected readonly pendingDelete = signal<Discount | null>(null);
  protected readonly selectedDiscount = signal<Discount | null>(null);

  protected readonly canCreate = computed(() => this.permissions.hasPermission('Discounts.Create'));
  protected readonly canEdit = computed(() => this.permissions.hasPermission('Discounts.Edit'));
  protected readonly canDelete = computed(() => this.permissions.hasPermission('Discounts.Delete'));

  protected readonly filteredDiscounts = computed(() => {
    const search = this.searchTerm().trim().toLocaleLowerCase();
    const status = this.statusFilter();
    const scope = this.scopeFilter();
    const discountScope = this.route.snapshot.data['discountScope'] as DiscountScope | undefined;
    return this.discounts().filter(discount => {
      const computedStatus = this.discountsService.computeStatus(discount);
      const matchesSearch = !search ||
        discount.name.toLocaleLowerCase().includes(search) ||
        discount.code.toLocaleLowerCase().includes(search);
      const matchesStatus = status === 'all' || computedStatus === status;
      const matchesScope = scope === 'all' || discount.scope === scope;
      const matchesDiscountScope = discountScope === 'products'
        ? discount.scope !== 'order'
        : discountScope === 'order'
          ? discount.scope === 'order'
          : true;
      return matchesSearch && matchesStatus && matchesScope && matchesDiscountScope;
    });
  });

  protected readonly totalPages = computed(() => Math.max(1, Math.ceil(this.filteredDiscounts().length / this.pageSize)));
  protected readonly visibleDiscounts = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.filteredDiscounts().slice(start, start + this.pageSize);
  });
  protected readonly firstVisible = computed(() => this.filteredDiscounts().length ? (this.page() - 1) * this.pageSize + 1 : 0);
  protected readonly lastVisible = computed(() => Math.min(this.page() * this.pageSize, this.filteredDiscounts().length));

  protected text(key: DiscountsCopyKey): string {
    return DISCOUNTS_COPY[this.i18n.language()][key];
  }

  protected statusLabel(status: DiscountStatus): string {
    const computedStatus = this.discountsService.computeStatus(this.selectedDiscount()!);
    return this.text(computedStatus === 'active' ? 'isActive' : computedStatus === 'inactive' ? 'isInactive' : computedStatus === 'expired' ? 'isExpired' : 'isScheduled');
  }

  protected discountStatusLabel(discount: Discount): string {
    return this.text(this.discountsService.computeStatus(discount) === 'active' ? 'isActive' : this.discountsService.computeStatus(discount) === 'inactive' ? 'isInactive' : this.discountsService.computeStatus(discount) === 'expired' ? 'isExpired' : 'isScheduled');
  }

  protected discountTypeLabel(type: DiscountType): string {
    return this.text(type === 'percentage' ? 'typePercentage' : type === 'fixed' ? 'typeFixed' : 'typeFreeShipping');
  }

  protected scopeLabel(scope: DiscountScope): string {
    return this.text(scope === 'order' ? 'scopeOrder' : scope === 'products' ? 'scopeProducts' : 'scopeCategories');
  }

  protected discountValueLabel(discount: Discount): string {
    if (discount.type === 'percentage') {
      return `${discount.value}%`;
    }
    if (discount.type === 'fixed') {
      return discount.value.toLocaleString();
    }
    return this.text('typeFreeShipping');
  }

  protected formatDate(value: string): string {
    const locale = { en: 'en-US', fa: 'fa-IR', de: 'de-DE' }[this.i18n.language()];
    return new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(value));
  }

  protected updateSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
    this.page.set(1);
  }

  protected updateStatusFilter(event: Event): void {
    this.statusFilter.set((event.target as HTMLSelectElement).value as 'all' | DiscountStatus);
    this.page.set(1);
  }

  protected updateScopeFilter(event: Event): void {
    this.scopeFilter.set((event.target as HTMLSelectElement).value as 'all' | DiscountScope);
    this.page.set(1);
  }

  protected clearFilters(): void {
    this.searchTerm.set('');
    this.statusFilter.set('all');
    this.scopeFilter.set('all');
    this.page.set(1);
  }

  protected goToPage(page: number): void {
    this.page.set(Math.min(Math.max(page, 1), this.totalPages()));
  }

  protected confirmDeleteDiscount(discount: Discount): void {
    this.pendingDelete.set(discount);
  }

  protected deleteDiscount(): void {
    const discount = this.pendingDelete();
    if (!discount) {
      return;
    }
    const success = this.discountsService.delete(discount.id);
    this.pendingDelete.set(null);
    if (success) {
      this.notifications.success(this.text('deleted'));
      this.goToPage(this.page());
    }
  }

  protected viewDiscount(discount: Discount): void {
    this.selectedDiscount.set(discount);
  }

  protected closeDetails(): void {
    this.selectedDiscount.set(null);
  }

  protected toggleStatus(discount: Discount): void {
    const current = this.discountsService.computeStatus(discount);
    const next = current === 'active' ? 'inactive' : 'active';
    this.discountsService.setStatus(discount.id, next);
    this.notifications.success(this.text(next === 'active' ? 'isActive' : 'isInactive'));
  }

  private initialScopeFilter(): 'all' | DiscountScope {
    const scope = this.route.snapshot.data['discountScope'] as DiscountScope | undefined;
    return scope ?? 'all';
  }
}

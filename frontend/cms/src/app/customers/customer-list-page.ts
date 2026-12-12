import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideEye, LucidePencil, LucidePlus, LucideSearch, LucideTrash2, LucideUserRoundCheck } from '@lucide/angular';
import { AdminLanguageService } from '../admin-language.service';
import { customerText, type CustomerCopyKey } from './customers.copy';
import type { Customer } from './customer.models';
import { HasPermissionDirective } from '../access-control/directives/has-permission.directive';
import { NotificationService } from '../access-control/services/notification.service';
import { CustomerGroupsService } from './customer-groups.service';
import { CustomersService } from './customers.service';
import { ConfirmDialog } from '../access-control/shared/components/confirm-dialog';

@Component({
  selector: 'app-customer-list-page',
  standalone: true,
  imports: [RouterLink, HasPermissionDirective, ConfirmDialog, LucideEye, LucidePencil, LucidePlus, LucideSearch, LucideTrash2, LucideUserRoundCheck],
  templateUrl: './customer-list-page.html',
  styleUrl: './customer-list-page.css'
})
export class CustomerListPage {
  protected readonly i18n = inject(AdminLanguageService);
  private readonly customersService = inject(CustomersService);
  private readonly groupsService = inject(CustomerGroupsService);
  private readonly notifications = inject(NotificationService);

  protected readonly groups = this.groupsService.groups;
  protected readonly searchTerm = signal('');
  protected readonly groupFilter = signal('all');
  protected readonly statusFilter = signal<'all' | 'active' | 'inactive'>('all');
  protected readonly page = signal(1);
  protected readonly pageSize = 7;
  protected readonly pendingDelete = signal<string | null>(null);

  protected readonly filteredCustomers = computed(() => {
    const search = this.searchTerm().trim().toLocaleLowerCase();
    const groupId = this.groupFilter();
    const status = this.statusFilter();
    return this.customersService.customers().filter(customer => {
      const matchesSearch = !search || customer.fullName.toLocaleLowerCase().includes(search) || customer.email.toLocaleLowerCase().includes(search);
      const matchesGroup = groupId === 'all' || customer.groupId === groupId;
      const matchesStatus = status === 'all' || (status === 'active' ? customer.isActive : !customer.isActive);
      return matchesSearch && matchesGroup && matchesStatus;
    });
  });
  protected readonly totalPages = computed(() => Math.max(1, Math.ceil(this.filteredCustomers().length / this.pageSize)));
  protected readonly visibleCustomers = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.filteredCustomers().slice(start, start + this.pageSize);
  });
  protected readonly firstVisible = computed(() => this.filteredCustomers().length ? (this.page() - 1) * this.pageSize + 1 : 0);
  protected readonly lastVisible = computed(() => Math.min(this.page() * this.pageSize, this.filteredCustomers().length));

  protected text(key: CustomerCopyKey): string {
    return customerText(this.i18n.language(), key);
  }

  protected groupName(groupId: string | null): string {
    if (!groupId) {
      return this.text('selectGroup');
    }
    const group = this.groups().find(g => g.id === groupId);
    return group ? group.name : this.text('selectGroup');
  }

  protected formatDate(value: string): string {
    const locale = { en: 'en-US', fa: 'fa-IR', de: 'de-DE', ar: 'ar-SA' }[this.i18n.language()];
    return new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(value));
  }

  protected updateSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
    this.page.set(1);
  }

  protected updateGroupFilter(event: Event): void {
    this.groupFilter.set((event.target as HTMLSelectElement).value);
    this.page.set(1);
  }

  protected updateStatusFilter(event: Event): void {
    this.statusFilter.set((event.target as HTMLSelectElement).value as 'all' | 'active' | 'inactive');
    this.page.set(1);
  }

  protected clearFilters(): void {
    this.searchTerm.set('');
    this.groupFilter.set('all');
    this.statusFilter.set('all');
    this.page.set(1);
  }

  protected goToPage(page: number): void {
    this.page.set(Math.min(Math.max(page, 1), this.totalPages()));
  }

  protected toggleStatus(customer: Customer): void {
    this.customersService.setActive(customer.id, !customer.isActive);
    this.notifications.success(this.text('customerStatusUpdated'));
  }

  protected confirmDelete(id: string): void {
    this.pendingDelete.set(id);
  }

  protected deleteCustomer(): void {
    const id = this.pendingDelete();
    if (!id) {
      return;
    }
    this.customersService.delete(id);
    this.pendingDelete.set(null);
    this.goToPage(this.page());
    this.notifications.success(this.text('customerDeleted'));
  }
}

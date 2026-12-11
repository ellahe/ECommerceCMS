import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideEye, LucidePackageOpen, LucidePencil, LucidePlus, LucideSearch } from '@lucide/angular';
import { AdminLanguageService } from '../admin-language.service';
import { HasPermissionDirective } from '../access-control/directives/has-permission.directive';
import { NotificationService } from '../access-control/services/notification.service';
import { PermissionService } from '../access-control/services/permission.service';
import type { Shipment, ShipmentStatus, ShipmentStatusFilter } from './shipment.models';
import { SHIPMENT_STATUSES } from './shipment.models';
import { SHIPMENTS_COPY, type ShipmentsCopyKey } from './shipments.copy';
import { ShipmentsService } from './shipments.service';
import { ShippingMethodsService } from './shipping-methods.service';

@Component({
  selector: 'app-shipments-list-page',
  standalone: true,
  imports: [RouterLink, HasPermissionDirective, LucideEye, LucidePackageOpen, LucidePencil, LucidePlus, LucideSearch],
  templateUrl: './shipments-list-page.html',
  styleUrl: './shipments-list-page.css'
})
export class ShipmentsListPage {
  protected readonly i18n = inject(AdminLanguageService);
  protected readonly shipmentsService = inject(ShipmentsService);
  protected readonly methods = inject(ShippingMethodsService).methods;
  private readonly notifications = inject(NotificationService);
  private readonly permissions = inject(PermissionService);

  protected readonly shipments = this.shipmentsService.shipments;
  protected readonly statuses = SHIPMENT_STATUSES;
  protected readonly searchTerm = signal('');
  protected readonly statusFilter = signal<ShipmentStatusFilter>('all');
  protected readonly methodFilter = signal('all');
  protected readonly page = signal(1);
  protected readonly pageSize = 6;
  protected readonly selectedShipment = signal<Shipment | null>(null);
  protected readonly canManage = computed(() => this.permissions.hasPermission('Shipping.Manage'));

  protected readonly filteredShipments = computed(() => {
    const search = this.searchTerm().trim().toLocaleLowerCase();
    const status = this.statusFilter();
    const methodId = this.methodFilter();
    return this.shipments().filter(shipment => {
      const matchesSearch = !search ||
        shipment.shipmentNumber.toLocaleLowerCase().includes(search) ||
        shipment.orderNumber.toLocaleLowerCase().includes(search) ||
        shipment.customerName.toLocaleLowerCase().includes(search) ||
        shipment.carrier.toLocaleLowerCase().includes(search) ||
        shipment.trackingNumber.toLocaleLowerCase().includes(search);
      const matchesStatus = status === 'all' || shipment.status === status;
      const matchesMethod = methodId === 'all' || shipment.shippingMethodId === methodId;
      return matchesSearch && matchesStatus && matchesMethod;
    });
  });

  protected readonly hasActiveFilters = computed(() =>
    this.searchTerm() !== '' || this.statusFilter() !== 'all' || this.methodFilter() !== 'all'
  );

  protected readonly totalPages = computed(() => Math.max(1, Math.ceil(this.filteredShipments().length / this.pageSize)));
  protected readonly visibleShipments = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.filteredShipments().slice(start, start + this.pageSize);
  });
  protected readonly firstVisible = computed(() => this.filteredShipments().length ? (this.page() - 1) * this.pageSize + 1 : 0);
  protected readonly lastVisible = computed(() => Math.min(this.page() * this.pageSize, this.filteredShipments().length));

  protected text(key: ShipmentsCopyKey): string {
    return SHIPMENTS_COPY[this.i18n.language()][key];
  }

  protected formatDate(value: string): string {
    if (!value) {
      return '—';
    }
    const locale = { en: 'en-US', fa: 'fa-IR', de: 'de-DE', ar: 'ar-SA' }[this.i18n.language()];
    return new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(value));
  }

  protected updateSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
    this.page.set(1);
  }

  protected updateStatusFilter(event: Event): void {
    this.statusFilter.set((event.target as HTMLSelectElement).value as ShipmentStatusFilter);
    this.page.set(1);
  }

  protected updateMethodFilter(event: Event): void {
    this.methodFilter.set((event.target as HTMLSelectElement).value);
    this.page.set(1);
  }

  protected clearFilters(): void {
    this.searchTerm.set('');
    this.statusFilter.set('all');
    this.methodFilter.set('all');
    this.page.set(1);
  }

  protected goToPage(page: number): void {
    this.page.set(Math.min(Math.max(page, 1), this.totalPages()));
  }

  protected updateStatus(shipment: Shipment, event: Event): void {
    const status = (event.target as HTMLSelectElement).value as ShipmentStatus;
    const updated = this.shipmentsService.setStatus(shipment.id, status);
    if (updated) {
      this.notifications.success(this.text('statusUpdated'));
    }
  }
}

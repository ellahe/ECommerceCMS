import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideEye, LucideMap, LucideSearch } from '@lucide/angular';
import { AdminLanguageService } from '../admin-language.service';
import { SHIPMENT_STATUSES, type ShipmentStatus, type ShipmentStatusFilter } from './shipment.models';
import { ORDER_TRACKING_COPY, type OrderTrackingCopyKey } from './order-tracking.copy';
import type { TrackingEventStatus, TrackingRecord } from './order-tracking.models';
import { OrderTrackingService } from './order-tracking.service';

@Component({
  selector: 'app-order-tracking-page',
  standalone: true,
  imports: [RouterLink, LucideEye, LucideMap, LucideSearch],
  templateUrl: './order-tracking-page.html',
  styleUrl: './order-tracking-page.css'
})
export class OrderTrackingPage {
  protected readonly i18n = inject(AdminLanguageService);
  private readonly trackingService = inject(OrderTrackingService);

  protected readonly records = this.trackingService.records;
  protected readonly carriers = this.trackingService.carriers;
  protected readonly statuses = SHIPMENT_STATUSES;
  protected readonly searchTerm = signal('');
  protected readonly statusFilter = signal<ShipmentStatusFilter>('all');
  protected readonly carrierFilter = signal('all');
  protected readonly page = signal(1);
  protected readonly pageSize = 6;
  protected readonly selectedRecord = signal<TrackingRecord | null>(null);

  protected readonly filteredRecords = computed(() => {
    const search = this.searchTerm().trim().toLocaleLowerCase();
    const status = this.statusFilter();
    const carrier = this.carrierFilter();
    return this.records().filter(record => {
      const shipment = record.shipment;
      const matchesSearch = !search ||
        shipment.shipmentNumber.toLocaleLowerCase().includes(search) ||
        shipment.orderNumber.toLocaleLowerCase().includes(search) ||
        shipment.customerName.toLocaleLowerCase().includes(search) ||
        shipment.carrier.toLocaleLowerCase().includes(search) ||
        shipment.trackingNumber.toLocaleLowerCase().includes(search);
      const matchesStatus = status === 'all' || shipment.status === status;
      const matchesCarrier = carrier === 'all' || shipment.carrier === carrier;
      return matchesSearch && matchesStatus && matchesCarrier;
    });
  });

  protected readonly hasActiveFilters = computed(() =>
    this.searchTerm() !== '' || this.statusFilter() !== 'all' || this.carrierFilter() !== 'all'
  );

  protected readonly totalPages = computed(() => Math.max(1, Math.ceil(this.filteredRecords().length / this.pageSize)));
  protected readonly visibleRecords = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.filteredRecords().slice(start, start + this.pageSize);
  });
  protected readonly firstVisible = computed(() => this.filteredRecords().length ? (this.page() - 1) * this.pageSize + 1 : 0);
  protected readonly lastVisible = computed(() => Math.min(this.page() * this.pageSize, this.filteredRecords().length));

  protected text(key: OrderTrackingCopyKey): string {
    return ORDER_TRACKING_COPY[this.i18n.language()][key];
  }

  protected hasTracking(record: TrackingRecord): boolean {
    return record.shipment.trackingNumber.trim().length > 0;
  }

  protected statusClass(status: ShipmentStatus | TrackingEventStatus): string {
    if (status === 'delivered') {
      return 'status-success';
    }
    if (status === 'failed' || status === 'cancelled') {
      return 'status-danger';
    }
    if (status === 'shipped' || status === 'inTransit' || status === 'outForDelivery') {
      return 'status-info';
    }
    return 'status-warning';
  }

  protected formatDate(value: string): string {
    const locale = this.locale();
    return new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(value));
  }

  protected formatDateTime(value: string): string {
    const locale = this.locale();
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(value));
  }

  protected updateSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
    this.page.set(1);
  }

  protected updateStatusFilter(event: Event): void {
    this.statusFilter.set((event.target as HTMLSelectElement).value as ShipmentStatusFilter);
    this.page.set(1);
  }

  protected updateCarrierFilter(event: Event): void {
    this.carrierFilter.set((event.target as HTMLSelectElement).value);
    this.page.set(1);
  }

  protected clearFilters(): void {
    this.searchTerm.set('');
    this.statusFilter.set('all');
    this.carrierFilter.set('all');
    this.page.set(1);
  }

  protected goToPage(page: number): void {
    this.page.set(Math.min(Math.max(page, 1), this.totalPages()));
  }

  private locale(): string {
    return { en: 'en-US', fa: 'fa-IR', de: 'de-DE', ar: 'ar-SA' }[this.i18n.language()];
  }
}

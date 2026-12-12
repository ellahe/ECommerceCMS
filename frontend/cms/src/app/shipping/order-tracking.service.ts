import { computed, inject, Injectable } from '@angular/core';
import { ShipmentsService } from './shipments.service';
import { buildTrackingEvents } from './order-tracking.mock';
import type { TrackingRecord } from './order-tracking.models';

@Injectable({ providedIn: 'root' })
export class OrderTrackingService {
  private readonly shipmentsService = inject(ShipmentsService);

  readonly records = computed<TrackingRecord[]>(() =>
    this.shipmentsService.shipments().map(shipment => ({
      shipment,
      events: buildTrackingEvents(shipment).sort((first, second) => first.timestamp.localeCompare(second.timestamp))
    }))
  );

  readonly carriers = computed(() =>
    [...new Set(this.records().map(record => record.shipment.carrier))].sort((first, second) => first.localeCompare(second))
  );

  getByShipmentId(shipmentId: string): TrackingRecord | undefined {
    return this.records().find(record => record.shipment.id === shipmentId);
  }

  hasTrackingNumber(record: TrackingRecord): boolean {
    return record.shipment.trackingNumber.trim().length > 0;
  }
}

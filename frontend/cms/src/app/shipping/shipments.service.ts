import { Injectable, inject, signal } from '@angular/core';
import { OrdersService } from '../orders/orders.service';
import { SHIPMENT_STATUSES, type Shipment, type ShipmentDraft, type ShipmentStatus } from './shipment.models';
import { MOCK_SHIPMENTS } from './shipments.mock';
import { ShippingMethodsService } from './shipping-methods.service';

@Injectable({ providedIn: 'root' })
export class ShipmentsService {
  private readonly shipmentState = signal<Shipment[]>(MOCK_SHIPMENTS.map(shipment => ({ ...shipment })));
  readonly shipments = this.shipmentState.asReadonly();
  private readonly ordersService = inject(OrdersService);
  private readonly methodsService = inject(ShippingMethodsService);

  getById(id: string): Shipment | undefined {
    return this.shipmentState().find(shipment => shipment.id === id);
  }

  orderExists(orderId: string): boolean {
    return this.ordersService.getById(orderId) !== undefined;
  }

  methodExists(methodId: string): boolean {
    return this.methodsService.getById(methodId) !== undefined;
  }

  orderHasShipment(orderId: string, exceptId?: string): boolean {
    return this.shipmentState().some(shipment => shipment.id !== exceptId && shipment.orderId === orderId);
  }

  create(draft: ShipmentDraft): Shipment | undefined {
    const order = this.ordersService.getById(draft.orderId);
    const method = this.methodsService.getById(draft.shippingMethodId);
    if (!order || !method || this.orderHasShipment(draft.orderId)) {
      return undefined;
    }
    const nextNumber = this.shipmentState().reduce((max, shipment) => {
      const numericPart = Number(shipment.shipmentNumber.replace(/\D/g, ''));
      return Math.max(max, numericPart);
    }, 5000) + 1;
    const shipment: Shipment = {
      ...draft,
      id: crypto.randomUUID(),
      shipmentNumber: `SHP-${nextNumber}`,
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      shippingMethodName: method.name,
      createdAt: new Date().toISOString()
    };
    this.shipmentState.update(shipments => [shipment, ...shipments]);
    return shipment;
  }

  update(id: string, draft: ShipmentDraft): Shipment | undefined {
    if (!this.getById(id)) {
      return undefined;
    }
    const order = this.ordersService.getById(draft.orderId);
    const method = this.methodsService.getById(draft.shippingMethodId);
    if (!order || !method || this.orderHasShipment(draft.orderId, id)) {
      return undefined;
    }
    let updated: Shipment | undefined;
    this.shipmentState.update(shipments => shipments.map(shipment => {
      if (shipment.id !== id) {
        return shipment;
      }
      updated = {
        ...draft,
        id,
        shipmentNumber: shipment.shipmentNumber,
        orderNumber: order.orderNumber,
        customerName: order.customerName,
        shippingMethodName: method.name,
        createdAt: shipment.createdAt,
        updatedAt: new Date().toISOString()
      };
      return updated;
    }));
    return updated;
  }

  setStatus(id: string, status: ShipmentStatus): Shipment | undefined {
    if (!SHIPMENT_STATUSES.includes(status) || !this.getById(id)) {
      return undefined;
    }
    let updated: Shipment | undefined;
    this.shipmentState.update(shipments => shipments.map(shipment => {
      if (shipment.id !== id) {
        return shipment;
      }
      updated = { ...shipment, status, updatedAt: new Date().toISOString() };
      return updated;
    }));
    return updated;
  }
}

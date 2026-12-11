import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators, type AbstractControl, type ValidationErrors, type ValidatorFn } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LucideCheck, LucideChevronDown, LucidePackageOpen, LucideSettings, LucideTruck } from '@lucide/angular';
import { AdminLanguageService } from '../admin-language.service';
import { NotificationService } from '../access-control/services/notification.service';
import { OrdersService } from '../orders/orders.service';
import type { Order } from '../orders/order.models';
import { SHIPMENT_STATUSES, type ShipmentDraft, type ShipmentStatus } from './shipment.models';
import { SHIPMENTS_COPY, type ShipmentsCopyKey } from './shipments.copy';
import { ShipmentsService } from './shipments.service';
import { ShippingMethodsService } from './shipping-methods.service';

interface ShipmentFormControls {
  orderId: FormControl<string>;
  carrier: FormControl<string>;
  trackingNumber: FormControl<string>;
  shippingMethodId: FormControl<string>;
  status: FormControl<ShipmentStatus>;
  shipmentDate: FormControl<string>;
  estimatedDeliveryDate: FormControl<string>;
}

const orderReferenceValidator = (
  orderExists: (orderId: string) => boolean,
  orderHasShipment: (orderId: string, exceptId?: string) => boolean,
  exceptId?: string
): ValidatorFn => (control: AbstractControl): ValidationErrors | null => {
  const value = String(control.value ?? '').trim();
  if (!value) {
    return null;
  }
  if (!orderExists(value)) {
    return { invalidOrder: true };
  }
  return orderHasShipment(value, exceptId) ? { orderAlreadyShipped: true } : null;
};

const methodReferenceValidator = (methodExists: (methodId: string) => boolean): ValidatorFn => (control: AbstractControl): ValidationErrors | null => {
  const value = String(control.value ?? '').trim();
  return value && !methodExists(value) ? { invalidMethod: true } : null;
};

const deliveryDateValidator: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
  const shipmentDate = group.get('shipmentDate')?.value;
  const estimatedDeliveryDate = group.get('estimatedDeliveryDate')?.value;
  if (shipmentDate && estimatedDeliveryDate && estimatedDeliveryDate < shipmentDate) {
    return { estimatedBeforeShipment: true };
  }
  return null;
};

@Component({
  selector: 'app-shipment-form-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LucideCheck, LucideChevronDown, LucidePackageOpen, LucideSettings, LucideTruck],
  templateUrl: './shipment-form-page.html',
  styleUrl: './shipment-form-page.css'
})
export class ShipmentFormPage {
  private readonly formBuilder = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly shipmentsService = inject(ShipmentsService);
  private readonly ordersService = inject(OrdersService);
  private readonly methodsService = inject(ShippingMethodsService);
  private readonly notifications = inject(NotificationService);
  protected readonly i18n = inject(AdminLanguageService);

  protected readonly shipmentId = this.route.snapshot.paramMap.get('id');
  protected readonly isEditing = this.shipmentId !== null;
  protected readonly shipment = this.shipmentId ? this.shipmentsService.getById(this.shipmentId) : undefined;
  protected readonly submitted = signal(false);
  protected readonly statuses = SHIPMENT_STATUSES;
  protected readonly methods = this.methodsService.methods;
  protected readonly orders = this.ordersService.orders;
  protected readonly selectableOrders = computed(() =>
    this.orders().filter(order => !this.shipmentsService.orderHasShipment(order.id, this.shipmentId ?? undefined))
  );

  protected readonly form: FormGroup<ShipmentFormControls> = this.formBuilder.group<ShipmentFormControls>({
    orderId: this.formBuilder.nonNullable.control('', [
      Validators.required,
      orderReferenceValidator(
        orderId => this.shipmentsService.orderExists(orderId),
        (orderId, exceptId) => this.shipmentsService.orderHasShipment(orderId, exceptId),
        this.shipmentId ?? undefined
      )
    ]),
    carrier: this.formBuilder.nonNullable.control('', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]),
    trackingNumber: this.formBuilder.nonNullable.control('', [Validators.required, Validators.minLength(3), Validators.maxLength(80)]),
    shippingMethodId: this.formBuilder.nonNullable.control('', [
      Validators.required,
      methodReferenceValidator(methodId => this.shipmentsService.methodExists(methodId))
    ]),
    status: this.formBuilder.nonNullable.control<ShipmentStatus>('pending', Validators.required),
    shipmentDate: this.formBuilder.nonNullable.control('', Validators.required),
    estimatedDeliveryDate: this.formBuilder.nonNullable.control('', Validators.required)
  }, { validators: deliveryDateValidator });

  private readonly selectedOrderId = toSignal(this.form.controls.orderId.valueChanges, {
    initialValue: this.form.controls.orderId.value
  });
  protected readonly selectedOrder = computed(() => this.ordersService.getById(this.selectedOrderId()));

  constructor() {
    if (this.shipmentId && !this.shipment) {
      void this.router.navigateByUrl('/shipping/shipments');
      return;
    }
    if (this.shipment) {
      this.form.patchValue({
        orderId: this.shipment.orderId,
        carrier: this.shipment.carrier,
        trackingNumber: this.shipment.trackingNumber,
        shippingMethodId: this.shipment.shippingMethodId,
        status: this.shipment.status,
        shipmentDate: this.shipment.shipmentDate,
        estimatedDeliveryDate: this.shipment.estimatedDeliveryDate
      });
    }
  }

  protected text(key: ShipmentsCopyKey): string {
    return SHIPMENTS_COPY[this.i18n.language()][key];
  }

  protected orderLabel(order: Order): string {
    return `#${order.orderNumber} · ${order.customerName}`;
  }

  protected hasError(controlName: keyof ShipmentFormControls, errorCode: string): boolean {
    const control = this.form.controls[controlName];
    return control.hasError(errorCode) && (control.touched || this.submitted());
  }

  protected hasDeliveryDateError(): boolean {
    return this.form.hasError('estimatedBeforeShipment') && (this.form.controls.estimatedDeliveryDate.touched || this.submitted());
  }

  protected saveShipment(): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      return;
    }

    const values = this.form.getRawValue();
    const draft: ShipmentDraft = {
      orderId: values.orderId,
      carrier: values.carrier.trim(),
      trackingNumber: values.trackingNumber.trim(),
      shippingMethodId: values.shippingMethodId,
      status: values.status,
      shipmentDate: values.shipmentDate,
      estimatedDeliveryDate: values.estimatedDeliveryDate
    };
    const saved = this.shipmentId
      ? this.shipmentsService.update(this.shipmentId, draft)
      : this.shipmentsService.create(draft);

    if (saved) {
      this.notifications.success(this.text(this.isEditing ? 'updated' : 'created'));
      void this.router.navigateByUrl('/shipping/shipments');
    }
  }
}

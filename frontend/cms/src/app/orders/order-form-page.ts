import { Component, computed, inject, signal } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LucideCheck, LucideChevronDown, LucideCreditCard, LucideMinus, LucidePackage, LucidePlus, LucideShoppingBag } from '@lucide/angular';
import { AdminLanguageService } from '../admin-language.service';
import { NotificationService } from '../access-control/services/notification.service';
import { ProductsService } from '../products/products.service';
import { CustomersService } from '../customers/customers.service';
import type { CurrencyCode } from '../products/product.models';
import { OrdersService } from './orders.service';
import { ordersText, type OrdersCopyKey } from './orders-page.copy';
import type { Order, OrderDraft, OrderStatus, PaymentStatus } from './order.models';

interface OrderItemControls {
  productId: FormControl<string>;
  quantity: FormControl<number>;
}

type OrderItemForm = FormGroup<OrderItemControls>;

interface OrderFormControls {
  customerId: FormControl<string>;
  customerName: FormControl<string>;
  email: FormControl<string>;
  phoneNumber: FormControl<string>;
  status: FormControl<OrderStatus>;
  paymentStatus: FormControl<PaymentStatus>;
  shippingAddress: FormControl<string>;
  note: FormControl<string>;
  shippingCost: FormControl<number>;
  currency: FormControl<CurrencyCode>;
  items: FormArray<OrderItemForm>;
}

@Component({
  selector: 'app-order-form-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LucideCheck, LucideChevronDown, LucideCreditCard, LucideMinus, LucidePackage, LucidePlus, LucideShoppingBag],
  templateUrl: './order-form-page.html',
  styleUrl: './order-form-page.css'
})
export class OrderFormPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly formBuilder = inject(FormBuilder);
  private readonly ordersService = inject(OrdersService);
  private readonly customersService = inject(CustomersService);
  private readonly productsService = inject(ProductsService);
  private readonly notifications = inject(NotificationService);
  protected readonly i18n = inject(AdminLanguageService);

  protected readonly orderId = this.route.snapshot.paramMap.get('id');
  protected readonly isEditing = this.orderId !== null;
  protected readonly submitted = signal(false);
  protected readonly products = this.productsService.products;
  protected readonly customers = this.customersService.customers;

  protected readonly form: FormGroup<OrderFormControls> = this.formBuilder.group<OrderFormControls>({
    customerId: this.formBuilder.nonNullable.control('', Validators.required),
    customerName: this.formBuilder.nonNullable.control('', [Validators.required, Validators.minLength(2)]),
    email: this.formBuilder.nonNullable.control('', [Validators.required, Validators.email]),
    phoneNumber: this.formBuilder.nonNullable.control(''),
    status: this.formBuilder.nonNullable.control<OrderStatus>('pending', Validators.required),
    paymentStatus: this.formBuilder.nonNullable.control<PaymentStatus>('pending', Validators.required),
    shippingAddress: this.formBuilder.nonNullable.control(''),
    note: this.formBuilder.nonNullable.control(''),
    shippingCost: this.formBuilder.nonNullable.control(0, Validators.min(0)),
    currency: this.formBuilder.nonNullable.control<CurrencyCode>('IRR', Validators.required),
    items: this.formBuilder.array<OrderItemForm>([])
  });
  private readonly formValue = toSignal(this.form.valueChanges, { initialValue: this.form.getRawValue() });
  protected readonly subtotal = computed(() => (this.formValue().items ?? []).reduce((sum, item) => {
    const productId = item?.productId;
    const quantity = item?.quantity ?? 0;
    const product = productId ? this.productsService.getById(productId) : undefined;
    return sum + (product ? (product.salePrice ?? product.regularPrice) * quantity : 0);
  }, 0));
  protected readonly total = computed(() => this.subtotal() + (Number(this.formValue().shippingCost) || 0));

  constructor() {
    const order = this.orderId ? this.ordersService.getById(this.orderId) : undefined;
    if (this.orderId && !order) {
      void this.router.navigateByUrl('/orders');
      return;
    }
    if (order) {
      this.patchOrder(order);
    } else {
      this.addItem();
    }

    this.form.controls.customerId.valueChanges.subscribe(customerId => {
      const customer = this.customersService.getById(customerId);
      if (customer) {
        this.form.controls.customerName.setValue(customer.fullName);
        this.form.controls.email.setValue(customer.email);
        this.form.controls.phoneNumber.setValue(customer.phoneNumber);
      }
    });
  }

  protected text(key: OrdersCopyKey): string {
    return ordersText(this.i18n.language(), key);
  }

  protected productPrice(productId: string): number {
    const product = this.productsService.getById(productId);
    return product?.salePrice ?? product?.regularPrice ?? 0;
  }

  protected productLabel(productId: string): string {
    const product = this.productsService.getById(productId);
    return product ? `${product.name} · ${product.sku}` : '';
  }

  protected customerLabel(customerId: string): string {
    const customer = this.customersService.getById(customerId);
    return customer ? `${customer.fullName} · ${customer.phoneNumber}` : '';
  }

  protected hasCustomerError(error: string): boolean {
    const field = this.form.controls.customerId;
    return field.hasError(error) && (field.touched || field.dirty || this.submitted());
  }

  protected formatMoney(value: number): string {
    const locale = { en: 'en-US', fa: 'fa-IR', de: 'de-DE', ar: 'ar-SA' }[this.i18n.language()];
    const currencyKey: Record<CurrencyCode, OrdersCopyKey> = { IRR: 'selectCurrency', USD: 'selectCurrency', EUR: 'selectCurrency' };
    return `${new Intl.NumberFormat(locale).format(value)} ${this.text(currencyKey[this.form.controls.currency.value])}`;
  }

  protected itemLineTotal(item: OrderItemForm): number {
    return this.productPrice(item.controls.productId.value) * item.controls.quantity.value;
  }

  protected addItem(): void {
    this.form.controls.items.push(this.createItem());
  }

  protected removeItem(index: number): void {
    if (this.form.controls.items.length > 1) {
      this.form.controls.items.removeAt(index);
    }
  }

  protected hasItemError(item: OrderItemForm, control: keyof OrderItemControls, error: string): boolean {
    const field = item.controls[control];
    return field.hasError(error) && (field.touched || this.submitted());
  }

  protected hasError(control: keyof Omit<OrderFormControls, 'items'>, error: string): boolean {
    const field = this.form.controls[control];
    return field.hasError(error) && (field.touched || this.submitted());
  }

  protected submit(): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();
    if (this.form.invalid || !this.form.controls.items.length) {
      return;
    }

    const values = this.form.getRawValue();
    const items = values.items.flatMap(item => {
      const product = this.productsService.getById(item.productId);
      if (!product) {
        return [];
      }
      return [{
        productId: product.id,
        productName: product.name,
        sku: product.sku,
        quantity: item.quantity,
        unitPrice: product.salePrice ?? product.regularPrice
      }];
    });
    if (!items.length) {
      return;
    }

    const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const draft: OrderDraft = {
      customerId: values.customerId,
      customerName: values.customerName.trim(),
      email: values.email.trim(),
      phoneNumber: values.phoneNumber.trim(),
      status: values.status,
      paymentStatus: values.paymentStatus,
      items,
      subtotal,
      shippingCost: values.shippingCost,
      total: subtotal + values.shippingCost,
      currency: values.currency,
      shippingAddress: values.shippingAddress.trim(),
      note: values.note.trim()
    };

    const savedOrder = this.orderId ? this.ordersService.update(this.orderId, draft) : this.ordersService.create(draft);
    if (savedOrder) {
      this.notifications.success(this.text(this.orderId ? 'orderUpdated' : 'orderCreated'));
      void this.router.navigateByUrl('/orders');
    }
  }

  private createItem(productId = '', quantity = 1): OrderItemForm {
    return this.formBuilder.group<OrderItemControls>({
      productId: this.formBuilder.nonNullable.control(productId, Validators.required),
      quantity: this.formBuilder.nonNullable.control(quantity, [Validators.required, Validators.min(1)])
    });
  }

  private patchOrder(order: Order): void {
    this.form.patchValue({
      customerId: order.customerId,
      customerName: order.customerName,
      email: order.email,
      phoneNumber: order.phoneNumber,
      status: order.status,
      paymentStatus: order.paymentStatus,
      shippingAddress: order.shippingAddress,
      note: order.note,
      shippingCost: order.shippingCost,
      currency: order.currency
    });
    order.items.forEach(item => this.form.controls.items.push(this.createItem(item.productId, item.quantity)));
  }
}

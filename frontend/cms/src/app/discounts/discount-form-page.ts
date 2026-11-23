import { Component, computed, inject, signal } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LucideCheck, LucideChevronDown, LucideMinus, LucidePlus, LucideTag, LucideTrash2 } from '@lucide/angular';
import { AdminLanguageService } from '../admin-language.service';
import { NotificationService } from '../access-control/services/notification.service';
import { DISCOUNTS_COPY, type DiscountsCopyKey } from './discounts.copy';
import { DiscountsService } from './discounts.service';
import { ProductsService } from '../products/products.service';
import { PRODUCT_CATEGORIES } from '../products/product-mock-data';
import type { Category } from '../products/product.models';
import type { Discount, DiscountDraft, DiscountScope, DiscountType } from './discount.models';

interface DiscountFormControls {
  name: FormControl<string>;
  code: FormControl<string>;
  description: FormControl<string>;
  type: FormControl<DiscountType>;
  value: FormControl<number>;
  startDate: FormControl<string>;
  endDate: FormControl<string>;
  minOrderAmount: FormControl<number | null>;
  maxDiscountAmount: FormControl<number | null>;
  usageLimit: FormControl<number | null>;
  usagePerCustomer: FormControl<number | null>;
  status: FormControl<'active' | 'inactive'>;
  scope: FormControl<DiscountScope>;
  productIds: FormArray<FormControl<string>>;
  categoryIds: FormArray<FormControl<string>>;
}

@Component({
  selector: 'app-discount-form-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LucideCheck, LucideChevronDown, LucideMinus, LucidePlus, LucideTag, LucideTrash2],
  templateUrl: './discount-form-page.html',
  styleUrl: './discount-form-page.css'
})
export class DiscountFormPage {
  private readonly formBuilder = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly discountsService = inject(DiscountsService);
  private readonly productsService = inject(ProductsService);
  protected readonly i18n = inject(AdminLanguageService);
  protected readonly notifications = inject(NotificationService);

  protected readonly discountId = this.route.snapshot.paramMap.get('id');
  protected readonly isEditing = this.discountId !== null;
  protected readonly discount = this.discountId ? this.discountsService.getById(this.discountId) : undefined;
  protected readonly submitted = signal(false);

  protected readonly products = this.productsService.products;
  protected readonly categories: Category[] = PRODUCT_CATEGORIES;

  protected readonly form: FormGroup<DiscountFormControls> = this.formBuilder.group<DiscountFormControls>({
    name: this.formBuilder.nonNullable.control('', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]),
    code: this.formBuilder.nonNullable.control('', [Validators.required, Validators.pattern(/^[A-Z0-9-]+$/)]),
    description: this.formBuilder.nonNullable.control(''),
    type: this.formBuilder.nonNullable.control<DiscountType>('percentage', Validators.required),
    value: this.formBuilder.nonNullable.control(0, [Validators.required, Validators.min(0)]),
    startDate: this.formBuilder.nonNullable.control('', Validators.required),
    endDate: this.formBuilder.nonNullable.control('', Validators.required),
    minOrderAmount: this.formBuilder.nonNullable.control<number | null>(0, Validators.min(0)),
    maxDiscountAmount: this.formBuilder.nonNullable.control<number | null>(null, Validators.min(0)),
    usageLimit: this.formBuilder.nonNullable.control<number | null>(null, Validators.min(1)),
    usagePerCustomer: this.formBuilder.nonNullable.control<number | null>(null, Validators.min(1)),
    status: this.formBuilder.nonNullable.control<'active' | 'inactive'>('active'),
    scope: this.formBuilder.nonNullable.control<DiscountScope>('order', Validators.required),
    productIds: this.formBuilder.array<FormControl<string>>([]),
    categoryIds: this.formBuilder.array<FormControl<string>>([])
  });

  constructor() {
    const today = new Date().toISOString().slice(0, 16);
    const nextMonth = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16);

    if (this.discountId && !this.discount) {
      void this.router.navigateByUrl('/discounts');
      return;
    }
    if (this.discount) {
      this.form.patchValue({
        name: this.discount.name,
        code: this.discount.code,
        description: this.discount.description ?? '',
        type: this.discount.type,
        value: this.discount.value,
        startDate: this.discount.startDate.slice(0, 16),
        endDate: this.discount.endDate.slice(0, 16),
        minOrderAmount: this.discount.minOrderAmount ?? null,
        maxDiscountAmount: this.discount.maxDiscountAmount ?? null,
        usageLimit: this.discount.usageLimit ?? null,
        usagePerCustomer: this.discount.usagePerCustomer ?? null,
        status: this.discount.status === 'active' ? 'active' : 'inactive',
        scope: this.discount.scope
      });
      (this.discount.productIds ?? []).forEach(id => this.productIds.push(this.formBuilder.nonNullable.control(id)));
      (this.discount.categoryIds ?? []).forEach(id => this.categoryIds.push(this.formBuilder.nonNullable.control(id)));
    } else {
      this.form.controls.startDate.setValue(today);
      this.form.controls.endDate.setValue(nextMonth);
    }

    this.form.controls.type.valueChanges.subscribe(() => {
      this.updateValueValidators();
    });

    this.form.controls.scope.valueChanges.subscribe(() => {
      if (this.form.controls.scope.value !== 'products') {
        while (this.productIds.length > 0) {
          this.productIds.removeAt(0);
        }
      }
      if (this.form.controls.scope.value !== 'categories') {
        while (this.categoryIds.length > 0) {
          this.categoryIds.removeAt(0);
        }
      }
    });

    this.updateValueValidators();
  }

  protected text(key: DiscountsCopyKey): string {
    return DISCOUNTS_COPY[this.i18n.language()][key];
  }

  protected hasError(controlName: keyof DiscountFormControls, errorCode: string): boolean {
    const control = this.form.controls[controlName];
    return control.hasError(errorCode) && (control.touched || this.submitted());
  }

  protected isCodeDuplicate(): boolean {
    return this.discountsService.codeExists(this.form.controls.code.value, this.discountId ?? undefined);
  }

  protected isDateRangeValid(): boolean {
    const start = this.form.controls.startDate.value;
    const end = this.form.controls.endDate.value;
    return !start || !end || new Date(end) > new Date(start);
  }

  protected isStartDateValid(): boolean {
    const start = this.form.controls.startDate.value;
    return !start || new Date(start) >= new Date(new Date().setHours(0, 0, 0, 0));
  }

  protected updateValueValidators(): void {
    const type = this.form.controls.type.value;
    const valueControl = this.form.controls.value;
    valueControl.clearValidators();
    valueControl.addValidators([Validators.required, Validators.min(0)]);
    if (type === 'percentage') {
      valueControl.addValidators(Validators.max(100));
    }
    valueControl.updateValueAndValidity();
  }

  protected isFreeShipping(): boolean {
    return this.form.controls.type.value === 'free-shipping';
  }

  protected isPercentage(): boolean {
    return this.form.controls.type.value === 'percentage';
  }

  protected isScopeOrder(): boolean {
    return this.form.controls.scope.value === 'order';
  }

  protected isScopeProducts(): boolean {
    return this.form.controls.scope.value === 'products';
  }

  protected isScopeCategories(): boolean {
    return this.form.controls.scope.value === 'categories';
  }

  protected get productIds(): FormArray {
    return this.form.controls.productIds;
  }

  protected get categoryIds(): FormArray {
    return this.form.controls.categoryIds;
  }

  protected addProductId(productId: string): void {
    if (!this.productIds.controls.some(c => c.value === productId)) {
      this.productIds.push(this.formBuilder.nonNullable.control(productId));
    }
  }

  protected removeProductId(index: number): void {
    this.productIds.removeAt(index);
  }

  protected addCategoryId(categoryId: string): void {
    if (!this.categoryIds.controls.some(c => c.value === categoryId)) {
      this.categoryIds.push(this.formBuilder.nonNullable.control(categoryId));
    }
  }

  protected removeCategoryId(index: number): void {
    this.categoryIds.removeAt(index);
  }

  protected productName(productId: string): string {
    const product = this.productsService.getById(productId);
    return product ? product.name : productId;
  }

  protected categoryName(categoryId: string): string {
    const category = this.categories.find(c => c.id === categoryId);
    return category ? category.name[this.i18n.language()] : categoryId;
  }

  protected saveDiscount(): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();

    if (this.form.invalid || !this.isDateRangeValid() || !this.isStartDateValid()) {
      return;
    }

    if (this.isCodeDuplicate()) {
      this.form.controls.code.setErrors({ ...this.form.controls.code.errors, codeDuplicate: true });
      this.form.controls.code.markAsTouched();
      return;
    }

    const values = this.form.getRawValue();
    const draft: DiscountDraft = {
      name: values.name.trim(),
      code: values.code.trim().toUpperCase(),
      description: values.description.trim() || undefined,
      type: values.type,
      value: values.value,
      startDate: values.startDate,
      endDate: values.endDate,
      minOrderAmount: values.minOrderAmount ?? undefined,
      maxDiscountAmount: values.maxDiscountAmount ?? undefined,
      usageLimit: values.usageLimit ?? undefined,
      usagePerCustomer: values.usagePerCustomer ?? undefined,
      status: values.status,
      scope: values.scope,
      productIds: this.isScopeProducts() ? this.productIds.controls.map(c => c.value) : undefined,
      categoryIds: this.isScopeCategories() ? this.categoryIds.controls.map(c => c.value) : undefined
    };

    const saved = this.discountId
      ? this.discountsService.update(this.discountId, draft)
      : this.discountsService.create(draft);

    if (saved) {
      const key = this.isEditing ? 'updatedLocally' : 'createdLocally';
      this.notifications.success(this.text(key));
      void this.router.navigateByUrl('/discounts');
    }
  }
}

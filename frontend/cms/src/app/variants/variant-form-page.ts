import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators, type ValidatorFn } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LucideCheck, LucidePackage, LucideSlidersHorizontal } from '@lucide/angular';
import { AdminLanguageService } from '../admin-language.service';
import { VARIANTS_COPY, type VariantsCopyKey } from './variants.copy';
import { VariantsService } from './variants.service';
import { ProductsService } from '../products/products.service';
import { AttributesService } from '../attributes/attributes.service';
import { PRODUCT_WAREHOUSES } from '../products/product-mock-data';
import { NotificationService } from '../access-control/services/notification.service';
import type { Attribute, Variant, VariantDraft } from '../products/product.models';

interface VariantFormControls {
  productId: FormControl<string>;
  sku: FormControl<string>;
  regularPrice: FormControl<number | null>;
  salePrice: FormControl<number | null>;
  purchasePrice: FormControl<number | null>;
  stockQuantity: FormControl<number | null>;
  minimumStock: FormControl<number | null>;
  warehouseId: FormControl<string>;
  stockStatus: FormControl<'in-stock' | 'out-of-stock' | 'preorder'>;
  isActive: FormControl<boolean>;
}

const salePriceValidator: ValidatorFn = control => {
  const regularPrice = control.get('regularPrice')?.value as number | null;
  const salePrice = control.get('salePrice')?.value as number | null;
  return salePrice !== null && salePrice !== undefined && regularPrice !== null && salePrice >= regularPrice
    ? { salePriceNotLower: true }
    : null;
};

@Component({
  selector: 'app-variant-form-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LucideCheck, LucidePackage, LucideSlidersHorizontal],
  templateUrl: './variant-form-page.html',
  styleUrl: './variant-form-page.css'
})
export class VariantFormPage {
  private readonly formBuilder = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly variantsService = inject(VariantsService);
  private readonly productsService = inject(ProductsService);
  private readonly attributesService = inject(AttributesService);
  private readonly notifications = inject(NotificationService);
  protected readonly i18n = inject(AdminLanguageService);

  protected readonly variantId = this.route.snapshot.paramMap.get('id');
  protected readonly isEditing = this.variantId !== null;
  protected readonly variant = this.variantId ? this.variantsService.getById(this.variantId) : undefined;

  protected readonly products = this.productsService.products;
  protected readonly warehouses = PRODUCT_WAREHOUSES;
  protected readonly activeAttributes = this.attributesService.attributes;

  protected readonly successMessageKey = signal<VariantsCopyKey | null>(null);
  public readonly submitted = signal(false);

  public readonly attributeValues = signal<Record<string, string | string[]>>({});

  protected readonly form: FormGroup<VariantFormControls> = this.formBuilder.group<VariantFormControls>({
    productId: this.formBuilder.nonNullable.control('', Validators.required),
    sku: this.formBuilder.nonNullable.control('', [Validators.required, Validators.maxLength(50), Validators.pattern(/^[a-zA-Z0-9._-]+$/)]),
    regularPrice: this.formBuilder.control<number | null>(null, [Validators.required, Validators.min(0.01)]),
    salePrice: this.formBuilder.control<number | null>(null, Validators.min(0.01)),
    purchasePrice: this.formBuilder.control<number | null>(null, Validators.min(0.01)),
    stockQuantity: this.formBuilder.control<number | null>(0, Validators.min(0)),
    minimumStock: this.formBuilder.control<number | null>(0, Validators.min(0)),
    warehouseId: this.formBuilder.nonNullable.control(''),
    stockStatus: this.formBuilder.nonNullable.control<'in-stock' | 'out-of-stock' | 'preorder'>('in-stock'),
    isActive: this.formBuilder.nonNullable.control(true)
  }, { validators: [salePriceValidator] });

  protected readonly successMessage = computed(() => {
    const key = this.successMessageKey();
    return key ? this.text(key) : '';
  });

  protected readonly selectedProduct = computed(() => this.products().find(product => product.id === this.form.controls.productId.value));
  protected readonly productAttributes = computed(() => {
    const product = this.selectedProduct();
    if (!product || !product.attributes) {
      return [] as { attributeId: string; value: string | string[] }[];
    }
    return Object.entries(product.attributes).map(([attributeId, value]) => ({ attributeId, value }));
  });

  constructor() {
    if (this.variantId && !this.variant) {
      void this.router.navigateByUrl('/products/variants');
    }
    if (this.variant) {
      this.form.patchValue({
        productId: this.variant.productId,
        sku: this.variant.sku,
        regularPrice: this.variant.regularPrice,
        salePrice: this.variant.salePrice,
        purchasePrice: this.variant.purchasePrice,
        stockQuantity: this.variant.inventory?.quantity ?? null,
        minimumStock: this.variant.inventory?.minimumQuantity ?? null,
        warehouseId: this.variant.inventory?.warehouseId ?? '',
        stockStatus: this.variant.inventory?.status ?? 'in-stock',
        isActive: this.variant.isActive
      });
      this.attributeValues.set({ ...this.variant.attributes });
    }
  }

  protected text(key: VariantsCopyKey): string {
    return VARIANTS_COPY[this.i18n.language()][key];
  }

  protected hasError(controlName: keyof VariantFormControls, errorCode: string): boolean {
    const control = this.form.controls[controlName];
    return control.hasError(errorCode) && (control.touched || this.submitted());
  }

  protected showSalePriceError(): boolean {
    const saleControl = this.form.controls.salePrice;
    return this.form.hasError('salePriceNotLower') && (saleControl.touched || this.submitted());
  }

  protected attributeValueFor(attributeId: string): string | string[] | undefined {
    return this.attributeValues()[attributeId];
  }

  protected updateAttributeValue(attributeId: string, value: string | string[]): void {
    this.attributeValues.update(current => ({ ...current, [attributeId]: value }));
  }

  protected toggleMultiSelectValue(attributeId: string, value: string): void {
    this.attributeValues.update(current => {
      const currentValues = (current[attributeId] as string[] | undefined) ?? [];
      const next = currentValues.includes(value) ? currentValues.filter(v => v !== value) : [...currentValues, value];
      return { ...current, [attributeId]: next };
    });
  }

  protected isMultiSelectValueSelected(attributeId: string, value: string): boolean {
    const current = this.attributeValues()[attributeId];
    return Array.isArray(current) && current.includes(value);
  }

  protected isMultiSelect(attribute: Attribute): boolean {
    return attribute.type === 'multi-select';
  }

  protected isSelect(attribute: Attribute): boolean {
    return attribute.type === 'select';
  }

  protected attributeValueOptions(attribute: Attribute): { id: string; label: string }[] {
    return attribute.values.map(value => ({ id: value.id, label: value.value[this.i18n.language()] }));
  }

  protected isActiveLabel(): boolean {
    return this.form.controls.isActive.value;
  }

  protected formatPrice(value: number | null): string {
    const locale = { en: 'en-US', fa: 'fa-IR', de: 'de-DE', ar: 'ar-SA' }[this.i18n.language()];
    return value === null || !Number.isFinite(value) ? '' : new Intl.NumberFormat(locale).format(value);
  }

  public saveVariant(): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();
    this.successMessageKey.set(null);
    if (this.form.invalid) {
      return;
    }

    const values = this.form.getRawValue();
    const productId = values.productId;
    const attributes = { ...this.attributeValues() };

    if (this.variantsService.skuExistsForProduct(productId, values.sku.trim(), this.variantId ?? undefined)) {
      this.form.controls.sku.setErrors({ ...(this.form.controls.sku.errors ?? {}), skuTaken: true });
      this.form.controls.sku.markAsTouched();
      return;
    }

    if (this.variantsService.combinationExists(productId, attributes, this.variantId ?? undefined)) {
      this.form.controls.sku.setErrors({ ...(this.form.controls.sku.errors ?? {}), combinationTaken: true });
      this.form.controls.sku.markAsTouched();
      return;
    }

    const draft: VariantDraft = {
      productId,
      sku: values.sku.trim(),
      attributes,
      regularPrice: values.regularPrice as number,
      salePrice: values.salePrice,
      purchasePrice: values.purchasePrice,
      inventory: {
        quantity: values.stockQuantity,
        minimumQuantity: values.minimumStock,
        warehouseId: values.warehouseId || null,
        status: values.stockStatus
      },
      isActive: values.isActive
    };

    const saved = this.variantId
      ? this.variantsService.update(this.variantId, draft)
      : this.variantsService.create(draft);

    if (saved) {
      this.notifications.success(this.text(this.isEditing ? 'updatedLocally' : 'createdLocally'));
      this.successMessageKey.set(this.isEditing ? 'updatedLocally' : 'createdLocally');
      void this.router.navigateByUrl('/products/variants');
    } else {
      this.notifications.success(this.text('invalidProduct'));
    }
  }
}

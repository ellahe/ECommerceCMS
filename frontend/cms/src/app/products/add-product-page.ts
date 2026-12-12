import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators, type ValidatorFn } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  LucideArrowUpFromLine,
  LucideCheck,
  LucideChevronDown,
  LucideCreditCard,
  LucidePackage,
  LucideSlidersHorizontal,
  LucideWarehouse
} from '@lucide/angular';
import { PRODUCT_BRANDS, PRODUCT_WAREHOUSES } from './product-mock-data';
import type { ProductImagePreview } from './product-image';
import { ProductImagesField } from './product-images-field';
import type {
  Attribute,
  AttributeType,
  CurrencyCode,
  ProductDraft,
  ProductType,
  PublicationStatus,
  StockStatus
} from './product.models';
import { AdminLanguageService } from '../admin-language.service';
import { PRODUCT_PAGE_COPY, type ProductPageCopyKey } from './product-page.copy';
import { ProductsService } from './products.service';
import { CategoriesService } from '../categories/categories.service';
import { AttributesService } from '../attributes/attributes.service';
import { NotificationService } from '../access-control/services/notification.service';

interface ProductFormControls {
  name: FormControl<string>;
  sku: FormControl<string>;
  categoryId: FormControl<string>;
  brandId: FormControl<string>;
  productType: FormControl<ProductType>;
  shortDescription: FormControl<string>;
  fullDescription: FormControl<string>;
  regularPrice: FormControl<number | null>;
  salePrice: FormControl<number | null>;
  purchasePrice: FormControl<number | null>;
  currency: FormControl<CurrencyCode>;
  stockQuantity: FormControl<number | null>;
  minimumStock: FormControl<number | null>;
  warehouseId: FormControl<string>;
  stockStatus: FormControl<StockStatus>;
  publicationStatus: FormControl<PublicationStatus>;
  showOnHomepage: FormControl<boolean>;
  featured: FormControl<boolean>;
}

const uniqueSkuValidator = (skuExists: (sku: string) => boolean): ValidatorFn => control => {
  const value = String(control.value ?? '').trim().toLocaleLowerCase();
  return value && skuExists(value) ? { skuTaken: true } : null;
};

const salePriceValidator: ValidatorFn = control => {
  const regularPrice = control.get('regularPrice')?.value as number | null;
  const salePrice = control.get('salePrice')?.value as number | null;
  return salePrice !== null && salePrice !== undefined && regularPrice !== null && salePrice >= regularPrice
    ? { salePriceNotLower: true }
    : null;
};

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

@Component({
  selector: 'app-add-product-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    LucideArrowUpFromLine,
    LucideCheck,
    LucideChevronDown,
    LucideCreditCard,
    LucidePackage,
    LucideSlidersHorizontal,
    LucideWarehouse,
    ProductImagesField
  ],
  templateUrl: './add-product-page.html',
  styleUrl: './add-product-page.css'
})
export class AddProductPage {
  private readonly formBuilder = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly productsService = inject(ProductsService);
  private readonly categoriesService = inject(CategoriesService);
  private readonly attributesService = inject(AttributesService);
  private readonly notifications = inject(NotificationService);
  protected readonly i18n = inject(AdminLanguageService);
  private readonly objectUrls = new Set<string>();
  protected readonly productId = this.route.snapshot.paramMap.get('id');
  protected readonly isEditing = this.productId !== null;

  protected readonly categories = this.categoriesService.categories;
  protected readonly brands = PRODUCT_BRANDS;
  protected readonly warehouses = PRODUCT_WAREHOUSES;
  protected readonly activeAttributes = this.attributesService.attributes;
  protected readonly attributeValues = signal<Record<string, string | string[]>>({});
  protected readonly mainImage = signal<ProductImagePreview | null>(null);
  protected readonly galleryImages = signal<ProductImagePreview[]>([]);
  protected readonly imageErrorKey = signal<ProductPageCopyKey | null>(null);
  protected readonly successMessageKey = signal<ProductPageCopyKey | null>(null);
  protected readonly submitted = signal(false);

  protected readonly form: FormGroup<ProductFormControls> = this.formBuilder.group<ProductFormControls>({
    name: this.formBuilder.nonNullable.control('', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]),
    sku: this.formBuilder.nonNullable.control('', [Validators.required, Validators.maxLength(50), Validators.pattern(/^[a-zA-Z0-9._-]+$/), uniqueSkuValidator(sku => this.productsService.skuExists(sku, this.productId ?? undefined))]),
    categoryId: this.formBuilder.nonNullable.control('', Validators.required),
    brandId: this.formBuilder.nonNullable.control(''),
    productType: this.formBuilder.nonNullable.control<ProductType>('physical', Validators.required),
    shortDescription: this.formBuilder.nonNullable.control('', Validators.maxLength(240)),
    fullDescription: this.formBuilder.nonNullable.control('', Validators.maxLength(5000)),
    regularPrice: this.formBuilder.control<number | null>(null, [Validators.required, Validators.min(0.01)]),
    salePrice: this.formBuilder.control<number | null>(null, Validators.min(0.01)),
    purchasePrice: this.formBuilder.control<number | null>(null, Validators.min(0.01)),
    currency: this.formBuilder.nonNullable.control<CurrencyCode>('IRR', Validators.required),
    stockQuantity: this.formBuilder.control<number | null>(0, Validators.min(0)),
    minimumStock: this.formBuilder.control<number | null>(0, Validators.min(0)),
    warehouseId: this.formBuilder.nonNullable.control(''),
    stockStatus: this.formBuilder.nonNullable.control<StockStatus>('in-stock'),
    publicationStatus: this.formBuilder.nonNullable.control<PublicationStatus>('draft'),
    showOnHomepage: this.formBuilder.nonNullable.control(false),
    featured: this.formBuilder.nonNullable.control(false)
  }, { validators: [salePriceValidator] });

  private readonly currentProductType = toSignal(
    this.form.controls.productType.valueChanges,
    { initialValue: this.form.controls.productType.value }
  );
  private readonly regularPrice = toSignal(
    this.form.controls.regularPrice.valueChanges,
    { initialValue: this.form.controls.regularPrice.value }
  );
  private readonly salePrice = toSignal(
    this.form.controls.salePrice.valueChanges,
    { initialValue: this.form.controls.salePrice.value }
  );

  protected readonly showInventory = computed(() => this.currentProductType() === 'physical');
  protected readonly imageError = computed(() => {
    const key = this.imageErrorKey();
    return key ? this.text(key) : null;
  });
  protected readonly successMessage = computed(() => {
    const key = this.successMessageKey();
    return key ? this.text(key) : '';
  });
  protected readonly discountPercent = computed(() => {
    const regular = this.regularPrice();
    const sale = this.salePrice();
    if (!regular || !sale || sale >= regular) {
      return null;
    }
    return Math.round(((regular - sale) / regular) * 100);
  });

  constructor() {
    const product = this.productId ? this.productsService.getById(this.productId) : undefined;
    if (this.productId && !product) {
      void this.router.navigateByUrl('/products/product-list');
    }
    if (product) {
      this.form.patchValue({
        name: product.name,
        sku: product.sku,
        categoryId: product.categoryId,
        brandId: product.brandId ?? '',
        productType: product.type,
        shortDescription: product.shortDescription,
        fullDescription: product.fullDescription,
        regularPrice: product.regularPrice,
        salePrice: product.salePrice,
        purchasePrice: product.purchasePrice,
        currency: product.currency,
        stockQuantity: product.inventory?.quantity ?? null,
        minimumStock: product.inventory?.minimumQuantity ?? null,
        warehouseId: product.inventory?.warehouseId ?? '',
        stockStatus: product.inventory?.status ?? 'in-stock',
        publicationStatus: product.publicationStatus,
        showOnHomepage: product.showOnHomepage,
        featured: product.featured
      });
      if (product.attributes) {
        this.attributeValues.set({ ...product.attributes });
      }
      if (product.mainImage) {
        this.mainImage.set(this.createPreview(product.mainImage));
      }
      if (product.galleryImages.length) {
        this.galleryImages.set(product.galleryImages.map(file => this.createPreview(file)));
      }
    }
    this.destroyRef.onDestroy(() => {
      for (const url of this.objectUrls) {
        URL.revokeObjectURL(url);
      }
    });
  }

  protected updateAttributeValue(attributeId: string, value: string | string[]): void {
    this.attributeValues.update(current => ({ ...current, [attributeId]: value }));
  }

  protected attributeValueFor(attributeId: string): string | string[] | undefined {
    return this.attributeValues()[attributeId];
  }

  protected isMultiSelect(attribute: Attribute): boolean {
    return attribute.type === 'multi-select';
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

  protected hasError(controlName: keyof ProductFormControls, errorCode: string): boolean {
    const control = this.form.controls[controlName];
    return control.hasError(errorCode) && (control.touched || this.submitted());
  }

  protected showSalePriceError(): boolean {
    const saleControl = this.form.controls.salePrice;
    return this.form.hasError('salePriceNotLower') && (saleControl.touched || this.submitted());
  }

  protected formatPrice(value: number | null): string {
    const locale = { en: 'en-US', fa: 'fa-IR', de: 'de-DE', ar: 'ar-SA' }[this.i18n.language()];
    return value === null || !Number.isFinite(value) ? '' : new Intl.NumberFormat(locale).format(value);
  }

  protected currencyLabel(): string {
    const labels: Record<CurrencyCode, ProductPageCopyKey> = {
      IRR: 'currencyToman',
      USD: 'currencyUsd',
      EUR: 'currencyEur'
    };
    return this.text(labels[this.form.controls.currency.value]);
  }

  protected text(key: ProductPageCopyKey): string {
    return PRODUCT_PAGE_COPY[this.i18n.language()][key];
  }

  protected onMainImageSelected(file: File): void {
    const issue = this.validateImage(file);
    if (issue) {
      this.imageErrorKey.set(issue);
      return;
    }

    this.imageErrorKey.set(null);
    const previous = this.mainImage();
    if (previous) {
      this.revokePreview(previous);
    }
    this.mainImage.set(this.createPreview(file));
  }

  protected onGalleryImagesSelected(files: File[]): void {
    if (!files.length) {
      return;
    }

    const validFiles = files.filter(file => !this.validateImage(file));
    const hasInvalidFile = validFiles.length !== files.length;
    this.imageErrorKey.set(hasInvalidFile ? 'imageFormatAndSizeError' : null);
    if (validFiles.length) {
      this.galleryImages.update(current => [...current, ...validFiles.map(file => this.createPreview(file))]);
    }
  }

  protected removeMainImage(): void {
    const preview = this.mainImage();
    if (preview) {
      this.revokePreview(preview);
      this.mainImage.set(null);
    }
  }

  protected removeGalleryImage(id: string): void {
    const preview = this.galleryImages().find(image => image.id === id);
    if (preview) {
      this.revokePreview(preview);
      this.galleryImages.update(images => images.filter(image => image.id !== id));
    }
  }

  protected saveProduct(): void {
    this.persistProduct(false);
  }

  protected saveDraft(): void {
    this.persistProduct(true);
  }

  private persistProduct(asDraft: boolean): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();
    this.successMessageKey.set(null);
    if (this.form.invalid) {
      return;
    }

    const values = this.form.getRawValue();
    const product: ProductDraft = {
      name: values.name.trim(),
      sku: values.sku.trim(),
      categoryId: values.categoryId,
      brandId: values.brandId || null,
      type: values.productType,
      shortDescription: values.shortDescription.trim(),
      fullDescription: values.fullDescription.trim(),
      regularPrice: values.regularPrice as number,
      salePrice: values.salePrice,
      purchasePrice: values.purchasePrice,
      currency: values.currency,
      inventory: values.productType === 'physical' ? {
        quantity: values.stockQuantity,
        minimumQuantity: values.minimumStock,
        warehouseId: values.warehouseId || null,
        status: values.stockStatus
      } : null,
      mainImage: this.mainImage()?.file ?? null,
      galleryImages: this.galleryImages().map(image => image.file),
      publicationStatus: asDraft ? 'draft' : values.publicationStatus,
      showOnHomepage: values.showOnHomepage,
      featured: values.featured
    };

    const productWithAttributes: ProductDraft = { ...product, attributes: Object.keys(this.attributeValues()).length ? this.attributeValues() : undefined };
    const savedProduct = this.productId
      ? this.productsService.update(this.productId, productWithAttributes)
      : this.productsService.create(productWithAttributes);
    if (savedProduct) {
      console.info('Product saved locally (mock only)', savedProduct);
      this.notifications.success(this.text('success'));
    }
    this.successMessageKey.set('success');
  }

  private validateImage(file: File): ProductPageCopyKey | null {
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      return 'imageTypeError';
    }
    if (file.size > MAX_IMAGE_SIZE) {
      return 'imageSizeError';
    }
    return null;
  }

  private createPreview(file: File): ProductImagePreview {
    const previewUrl = URL.createObjectURL(file);
    this.objectUrls.add(previewUrl);
    return { id: `${file.name}-${crypto.randomUUID()}`, file, previewUrl };
  }

  private revokePreview(preview: ProductImagePreview): void {
    URL.revokeObjectURL(preview.previewUrl);
    this.objectUrls.delete(preview.previewUrl);
  }
}

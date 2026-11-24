import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  LucideEye,
  LucideImage,
  LucidePackageSearch,
  LucidePencil,
  LucidePlus,
  LucideSearch,
  LucideTrash2
} from '@lucide/angular';
import { AdminLanguageService } from '../admin-language.service';
import { ConfirmDialog } from '../access-control/shared/components/confirm-dialog';
import { HasPermissionDirective } from '../access-control/directives/has-permission.directive';
import { NotificationService } from '../access-control/services/notification.service';
import { PermissionService } from '../access-control/services/permission.service';
import { PRODUCT_PAGE_COPY, type ProductPageCopyKey } from './product-page.copy';
import { productListText, type ProductListCopyKey } from './product-list.copy';
import { PRODUCT_BRANDS } from './product-mock-data';
import { ProductsService } from './products.service';
import { CategoriesService } from '../categories/categories.service';
import type { Brand, Category, CurrencyCode, Product, PublicationStatus } from './product.models';

@Component({
  selector: 'app-product-list-page',
  standalone: true,
  imports: [RouterLink, HasPermissionDirective, ConfirmDialog, LucideEye, LucideImage, LucidePackageSearch, LucidePencil, LucidePlus, LucideSearch, LucideTrash2],
  templateUrl: './product-list-page.html',
  styleUrl: './product-list-page.css'
})
export class ProductListPage {
  protected readonly i18n = inject(AdminLanguageService);
  private readonly productsService = inject(ProductsService);
  private readonly categoriesService = inject(CategoriesService);
  private readonly notifications = inject(NotificationService);
  private readonly permissions = inject(PermissionService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly imageUrls = new Map<string, { file: File; url: string }>();

  protected readonly categories = this.categoriesService.categories;
  protected readonly brands = PRODUCT_BRANDS;
  protected readonly searchTerm = signal('');
  protected readonly categoryFilter = signal('all');
  protected readonly brandFilter = signal('all');
  protected readonly statusFilter = signal<'all' | PublicationStatus>('all');
  protected readonly page = signal(1);
  protected readonly pageSize = 6;
  protected readonly selectedProduct = signal<Product | null>(null);
  protected readonly pendingDelete = signal<Product | null>(null);
  protected readonly products = this.productsService.products;
  protected readonly canChangePublicationStatus = computed(() => this.permissions.hasPermission('Products.Publish'));

  protected readonly filteredProducts = computed(() => {
    const search = this.searchTerm().trim().toLocaleLowerCase();
    const categoryId = this.categoryFilter();
    const brandId = this.brandFilter();
    const status = this.statusFilter();
    return this.products().filter(product => {
      const matchesSearch = !search || product.name.toLocaleLowerCase().includes(search) || product.sku.toLocaleLowerCase().includes(search);
      const matchesCategory = categoryId === 'all' || product.categoryId === categoryId;
      const matchesBrand = brandId === 'all' || product.brandId === brandId;
      const matchesStatus = status === 'all' || product.publicationStatus === status;
      return matchesSearch && matchesCategory && matchesBrand && matchesStatus;
    });
  });
  protected readonly totalPages = computed(() => Math.max(1, Math.ceil(this.filteredProducts().length / this.pageSize)));
  protected readonly visibleProducts = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.filteredProducts().slice(start, start + this.pageSize);
  });
  protected readonly firstVisible = computed(() => this.filteredProducts().length ? (this.page() - 1) * this.pageSize + 1 : 0);
  protected readonly lastVisible = computed(() => Math.min(this.page() * this.pageSize, this.filteredProducts().length));

  constructor() {
    this.destroyRef.onDestroy(() => {
      for (const entry of this.imageUrls.values()) {
        URL.revokeObjectURL(entry.url);
      }
    });
  }

  protected text(key: ProductListCopyKey): string {
    return productListText(this.i18n.language(), key);
  }

  protected categoryName(categoryId: string): string {
    return this.categories().find(category => category.id === categoryId)?.name[this.i18n.language()] ?? this.text('notApplicable');
  }

  protected brandName(brandId: string | null): string {
    return this.brands.find(brand => brand.id === brandId)?.name[this.i18n.language()] ?? this.text('notApplicable');
  }

  protected imageUrl(product: Product): string | null {
    const file = product.mainImage;
    if (!file) {
      return null;
    }
    const existing = this.imageUrls.get(product.id);
    if (existing?.file === file) {
      return existing.url;
    }
    if (existing) {
      URL.revokeObjectURL(existing.url);
    }
    const url = URL.createObjectURL(file);
    this.imageUrls.set(product.id, { file, url });
    return url;
  }

  protected formatPrice(amount: number | null, currency: CurrencyCode): string {
    if (amount === null) {
      return this.text('notApplicable');
    }
    const locale = { en: 'en-US', fa: 'fa-IR', de: 'de-DE', ar: 'ar-SA' }[this.i18n.language()];
    const currencyKey: Record<CurrencyCode, ProductPageCopyKey> = { IRR: 'currencyToman', USD: 'currencyUsd', EUR: 'currencyEur' };
    return `${new Intl.NumberFormat(locale).format(amount)} ${PRODUCT_PAGE_COPY[this.i18n.language()][currencyKey[currency]]}`;
  }

  protected statusLabel(status: PublicationStatus): string {
    return this.text(status);
  }

  protected updateSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
    this.page.set(1);
  }

  protected updateCategory(event: Event): void {
    this.categoryFilter.set((event.target as HTMLSelectElement).value);
    this.page.set(1);
  }

  protected updateBrand(event: Event): void {
    this.brandFilter.set((event.target as HTMLSelectElement).value);
    this.page.set(1);
  }

  protected updateStatusFilter(event: Event): void {
    this.statusFilter.set((event.target as HTMLSelectElement).value as 'all' | PublicationStatus);
    this.page.set(1);
  }

  protected clearFilters(): void {
    this.searchTerm.set('');
    this.categoryFilter.set('all');
    this.brandFilter.set('all');
    this.statusFilter.set('all');
    this.page.set(1);
  }

  protected goToPage(page: number): void {
    this.page.set(Math.min(Math.max(page, 1), this.totalPages()));
  }

  protected updatePublicationStatus(product: Product, event: Event): void {
    const status = (event.target as HTMLSelectElement).value as PublicationStatus;
    this.productsService.setPublicationStatus(product.id, status);
    this.notifications.success(this.text('statusUpdated'));
  }

  protected confirmDelete(): void {
    const product = this.pendingDelete();
    if (!product) {
      return;
    }
    this.productsService.delete(product.id);
    this.pendingDelete.set(null);
    this.selectedProduct.set(null);
    this.goToPage(this.page());
    this.notifications.success(this.text('deleted'));
  }
}

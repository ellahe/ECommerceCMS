import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { LucideBoxes, LucidePackage, LucidePackageSearch, LucideSearch, LucideTriangleAlert } from '@lucide/angular';
import { AdminLanguageService } from '../admin-language.service';
import { ProductsService } from '../products/products.service';
import { CategoriesService } from '../categories/categories.service';
import { inventoryText, type InventoryCopyKey } from './inventory-overview.copy';
import type { StockOverviewRow, StockOverviewStatus } from './inventory.models';

@Component({
  selector: 'app-stock-overview-page',
  standalone: true,
  imports: [LucideBoxes, LucidePackage, LucidePackageSearch, LucideSearch, LucideTriangleAlert],
  templateUrl: './stock-overview-page.html',
  styleUrl: './stock-overview-page.css'
})
export class StockOverviewPage {
  protected readonly i18n = inject(AdminLanguageService);
  private readonly productsService = inject(ProductsService);
  private readonly categoriesService = inject(CategoriesService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly imageUrls = new Map<string, { file: File; url: string }>();

  protected readonly categories = this.categoriesService.categories;
  protected readonly searchTerm = signal('');
  protected readonly categoryFilter = signal('all');
  protected readonly statusFilter = signal<'all' | StockOverviewStatus>('all');
  protected readonly products = this.productsService.products;
  protected readonly inventoryRows = computed<StockOverviewRow[]>(() => this.products()
    .filter(product => product.inventory !== null)
    .map(product => ({
      product,
      availableStock: product.inventory?.quantity ?? null,
      status: this.stockStatus(product)
    })));
  protected readonly totalProducts = computed(() => this.products().length);
  protected readonly totalStockQuantity = computed(() => this.inventoryRows().reduce((total, row) => total + (row.availableStock ?? 0), 0));
  protected readonly lowStockCount = computed(() => this.inventoryRows().filter(row => row.status === 'low-stock').length);
  protected readonly outOfStockCount = computed(() => this.inventoryRows().filter(row => row.status === 'out-of-stock').length);
  protected readonly filteredRows = computed(() => {
    const search = this.searchTerm().trim().toLocaleLowerCase();
    const categoryId = this.categoryFilter();
    const status = this.statusFilter();
    return this.inventoryRows().filter(row => {
      const matchesSearch = !search || row.product.name.toLocaleLowerCase().includes(search) || row.product.sku.toLocaleLowerCase().includes(search);
      const matchesCategory = categoryId === 'all' || row.product.categoryId === categoryId;
      const matchesStatus = status === 'all' || row.status === status;
      return matchesSearch && matchesCategory && matchesStatus;
    });
  });
  protected readonly hasProducts = computed(() => this.inventoryRows().length > 0);

  constructor() {
    this.destroyRef.onDestroy(() => {
      for (const entry of this.imageUrls.values()) {
        URL.revokeObjectURL(entry.url);
      }
    });
  }

  protected text(key: InventoryCopyKey): string {
    return inventoryText(this.i18n.language(), key);
  }

  protected categoryName(categoryId: string): string {
    return this.categories().find(category => category.id === categoryId)?.name[this.i18n.language()] ?? '—';
  }

  protected stockStatus(product: StockOverviewRow['product']): StockOverviewStatus {
    const inventory = product.inventory;
    if (!inventory || inventory.status === 'out-of-stock' || inventory.quantity === 0) {
      return 'out-of-stock';
    }
    if (inventory.quantity !== null && inventory.minimumQuantity !== null && inventory.quantity <= inventory.minimumQuantity) {
      return 'low-stock';
    }
    return 'in-stock';
  }

  protected statusLabel(status: StockOverviewStatus): string {
    const key = status === 'low-stock' ? 'lowStock' : status === 'out-of-stock' ? 'outOfStock' : 'inStock';
    return this.text(key);
  }

  protected stockNumber(value: number | null): string {
    if (value === null) {
      return '—';
    }
    const locale = { en: 'en-US', fa: 'fa-IR', de: 'de-DE', ar: 'ar-SA' }[this.i18n.language()];
    return new Intl.NumberFormat(locale).format(value);
  }

  protected imageUrl(row: StockOverviewRow): string | null {
    const file = row.product.mainImage;
    if (!file) {
      return null;
    }
    const existing = this.imageUrls.get(row.product.id);
    if (existing?.file === file) {
      return existing.url;
    }
    if (existing) {
      URL.revokeObjectURL(existing.url);
    }
    const url = URL.createObjectURL(file);
    this.imageUrls.set(row.product.id, { file, url });
    return url;
  }

  protected updateSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
  }

  protected updateCategory(event: Event): void {
    this.categoryFilter.set((event.target as HTMLSelectElement).value);
  }

  protected updateStatus(event: Event): void {
    this.statusFilter.set((event.target as HTMLSelectElement).value as 'all' | StockOverviewStatus);
  }

  protected clearFilters(): void {
    this.searchTerm.set('');
    this.categoryFilter.set('all');
    this.statusFilter.set('all');
  }
}

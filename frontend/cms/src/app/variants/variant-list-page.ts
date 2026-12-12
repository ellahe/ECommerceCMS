import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucidePlus, LucideSearch, LucidePencil, LucideTrash2, LucideLayoutList, LucidePackage, LucideSettings } from '@lucide/angular';
import { AdminLanguageService } from '../admin-language.service';
import { ConfirmDialog } from '../access-control/shared/components/confirm-dialog';
import { HasPermissionDirective } from '../access-control/directives/has-permission.directive';
import { NotificationService } from '../access-control/services/notification.service';
import { PermissionService } from '../access-control/services/permission.service';
import { VARIANTS_COPY, type VariantsCopyKey } from './variants.copy';
import { VariantsService } from './variants.service';
import { ProductsService } from '../products/products.service';
import type { ProductInventory, Variant } from '../products/product.models';

@Component({
  selector: 'app-variant-list-page',
  standalone: true,
  imports: [RouterLink, HasPermissionDirective, ConfirmDialog, LucidePlus, LucideSearch, LucidePencil, LucideTrash2, LucideLayoutList, LucidePackage],
  templateUrl: './variant-list-page.html',
  styleUrl: './variant-list-page.css'
})
export class VariantListPage {
  protected readonly i18n = inject(AdminLanguageService);
  private readonly variantsService = inject(VariantsService);
  private readonly productsService = inject(ProductsService);
  private readonly notifications = inject(NotificationService);
  private readonly permissions = inject(PermissionService);

  protected readonly variants = this.variantsService.variants;
  protected readonly products = this.productsService.products;
  protected readonly searchTerm = signal('');
  protected readonly page = signal(1);
  protected readonly pageSize = 6;
  protected readonly pendingDelete = signal<Variant | null>(null);
  protected readonly selectedVariant = signal<Variant | null>(null);

  protected readonly canCreate = computed(() => this.permissions.hasPermission('Variants.Create'));
  protected readonly canEdit = computed(() => this.permissions.hasPermission('Variants.Edit'));
  protected readonly canDelete = computed(() => this.permissions.hasPermission('Variants.Delete'));

  protected readonly filteredVariants = computed(() => {
    const search = this.searchTerm().trim().toLocaleLowerCase();
    return this.variants().filter(variant => {
      if (variant.sku.toLocaleLowerCase().includes(search)) {
        return true;
      }
      if (!search) {
        return true;
      }
      return Object.values(variant.attributes).some(value => {
        const values = Array.isArray(value) ? value : [value];
        return values.some(v => String(v).toLocaleLowerCase().includes(search));
      });
    });
  });

  protected readonly totalPages = computed(() => Math.max(1, Math.ceil(this.filteredVariants().length / this.pageSize)));
  protected readonly visibleVariants = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.filteredVariants().slice(start, start + this.pageSize);
  });

  protected readonly firstVisible = computed(() => this.filteredVariants().length ? (this.page() - 1) * this.pageSize + 1 : 0);
  protected readonly lastVisible = computed(() => Math.min(this.page() * this.pageSize, this.filteredVariants().length));

  protected text(key: VariantsCopyKey): string {
    return VARIANTS_COPY[this.i18n.language()][key];
  }

  protected productName(productId: string): string {
    return this.products().find(product => product.id === productId)?.name ?? this.text('notApplicable');
  }

  protected attributeDisplay(variant: Variant): string {
    return Object.entries(variant.attributes)
      .map(([attributeId, value]) => {
        const displayValue = Array.isArray(value) ? value.join(', ') : value;
        return `${attributeId}: ${displayValue}`;
      })
      .join('; ');
  }

  protected updateSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
    this.page.set(1);
  }

  protected clearFilters(): void {
    this.searchTerm.set('');
    this.page.set(1);
  }

  protected goToPage(page: number): void {
    this.page.set(Math.min(Math.max(page, 1), this.totalPages()));
  }

  protected confirmDeleteVariant(variant: Variant): void {
    this.pendingDelete.set(variant);
  }

  protected deleteVariant(): void {
    const variant = this.pendingDelete();
    if (!variant) {
      return;
    }
    const success = this.variantsService.delete(variant.id);
    this.pendingDelete.set(null);
    if (success) {
      this.notifications.success(this.text('deleted'));
      this.goToPage(this.page());
    }
  }

  protected viewVariant(variant: Variant): void {
    this.selectedVariant.set(variant);
  }

  protected closeDetails(): void {
    this.selectedVariant.set(null);
  }

  protected statusLabel(isActive: boolean): VariantsCopyKey {
    return isActive ? 'active' : 'inactive';
  }

  protected stockLabel(inventory: ProductInventory | null): VariantsCopyKey {
    if (!inventory) return 'notApplicable';
    if (inventory.status === 'out-of-stock') return 'outOfStock';
    if (inventory.quantity !== null && inventory.quantity <= (inventory.minimumQuantity ?? 0)) return 'lowStock';
    return 'inStock';
  }

  protected formatPrice(value: number | null): string {
    const locale = { en: 'en-US', fa: 'fa-IR', de: 'de-DE', ar: 'ar-SA' }[this.i18n.language()];
    return value === null || !Number.isFinite(value) ? '' : new Intl.NumberFormat(locale).format(value);
  }
}

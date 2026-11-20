import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucidePlus, LucideSearch, LucidePencil, LucideTrash2, LucideTag } from '@lucide/angular';
import { AdminLanguageService } from '../admin-language.service';
import { ConfirmDialog } from '../access-control/shared/components/confirm-dialog';
import { HasPermissionDirective } from '../access-control/directives/has-permission.directive';
import { NotificationService } from '../access-control/services/notification.service';
import { PermissionService } from '../access-control/services/permission.service';
import { BRANDS_COPY, type BrandsCopyKey } from './brands.copy';
import { BrandsService } from './brands.service';
import { ProductsService } from '../products/products.service';
import type { Brand } from '../products/product.models';

@Component({
  selector: 'app-brand-list-page',
  standalone: true,
  imports: [RouterLink, HasPermissionDirective, ConfirmDialog, LucidePlus, LucideSearch, LucidePencil, LucideTrash2, LucideTag],
  templateUrl: './brand-list-page.html',
  styleUrl: './brand-list-page.css'
})
export class BrandListPage {
  protected readonly i18n = inject(AdminLanguageService);
  private readonly brandsService = inject(BrandsService);
  private readonly productsService = inject(ProductsService);
  private readonly notifications = inject(NotificationService);
  private readonly permissions = inject(PermissionService);

  protected readonly brands = this.brandsService.brands;
  protected readonly products = this.productsService.products;
  protected readonly searchTerm = signal('');
  protected readonly statusFilter = signal<'all' | 'active' | 'inactive'>('all');
  protected readonly page = signal(1);
  protected readonly pageSize = 6;
  protected readonly pendingDelete = signal<Brand | null>(null);
  protected readonly selectedBrand = signal<Brand | null>(null);

  protected readonly canCreate = computed(() => this.permissions.hasPermission('Brands.Create'));
  protected readonly canEdit = computed(() => this.permissions.hasPermission('Brands.Edit'));
  protected readonly canDelete = computed(() => this.permissions.hasPermission('Brands.Delete'));

  protected readonly filteredBrands = computed(() => {
    const search = this.searchTerm().trim().toLocaleLowerCase();
    const status = this.statusFilter();
    return this.brands().filter(brand => {
      const matchesSearch = !search ||
        Object.values(brand.name).some(value => value.toLocaleLowerCase().includes(search)) ||
        (brand.description && Object.values(brand.description).some(value => value.toLocaleLowerCase().includes(search)));
      const matchesStatus = status === 'all' || (status === 'active' && brand.isActive) || (status === 'inactive' && !brand.isActive);
      return matchesSearch && matchesStatus;
    });
  });

  protected readonly totalPages = computed(() => Math.max(1, Math.ceil(this.filteredBrands().length / this.pageSize)));
  protected readonly visibleBrands = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.filteredBrands().slice(start, start + this.pageSize);
  });

  protected readonly firstVisible = computed(() => this.filteredBrands().length ? (this.page() - 1) * this.pageSize + 1 : 0);
  protected readonly lastVisible = computed(() => Math.min(this.page() * this.pageSize, this.filteredBrands().length));

  protected text(key: BrandsCopyKey): string {
    return BRANDS_COPY[this.i18n.language()][key];
  }

  protected productCount(brandId: string): number {
    return this.products().filter(product => product.brandId === brandId).length;
  }

  protected statusLabel(isActive: boolean): string {
    return this.text(isActive ? 'active' : 'inactive');
  }

  protected updateSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
    this.page.set(1);
  }

  protected updateStatusFilter(event: Event): void {
    this.statusFilter.set((event.target as HTMLSelectElement).value as 'all' | 'active' | 'inactive');
    this.page.set(1);
  }

  protected clearFilters(): void {
    this.searchTerm.set('');
    this.statusFilter.set('all');
    this.page.set(1);
  }

  protected goToPage(page: number): void {
    this.page.set(Math.min(Math.max(page, 1), this.totalPages()));
  }

  protected confirmDeleteBrand(brand: Brand): void {
    this.pendingDelete.set(brand);
  }

  protected deleteBrand(): void {
    const brand = this.pendingDelete();
    if (!brand) {
      return;
    }
    const success = this.brandsService.delete(brand.id);
    this.pendingDelete.set(null);
    if (success) {
      this.notifications.success(this.text('deleted'));
      this.goToPage(this.page());
    } else {
      this.notifications.success(this.text('cannotDelete'));
    }
  }

  protected viewBrand(brand: Brand): void {
    this.selectedBrand.set(brand);
  }

  protected closeDetails(): void {
    this.selectedBrand.set(null);
  }
}

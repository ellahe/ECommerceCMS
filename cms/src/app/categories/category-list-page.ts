import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucidePlus, LucideSearch, LucidePencil, LucideTrash2, LucidePackageSearch } from '@lucide/angular';
import { AdminLanguageService } from '../admin-language.service';
import { ConfirmDialog } from '../access-control/shared/components/confirm-dialog';
import { HasPermissionDirective } from '../access-control/directives/has-permission.directive';
import { NotificationService } from '../access-control/services/notification.service';
import { PermissionService } from '../access-control/services/permission.service';
import { CATEGORIES_COPY, type CategoriesCopyKey } from './categories.copy';
import { CategoriesService } from './categories.service';
import { ProductsService } from '../products/products.service';
import type { Category } from '../products/product.models';

@Component({
  selector: 'app-category-list-page',
  standalone: true,
  imports: [RouterLink, HasPermissionDirective, ConfirmDialog, LucidePlus, LucideSearch, LucidePencil, LucideTrash2, LucidePackageSearch],
  templateUrl: './category-list-page.html',
  styleUrl: './category-list-page.css'
})
export class CategoryListPage {
  protected readonly i18n = inject(AdminLanguageService);
  private readonly categoriesService = inject(CategoriesService);
  private readonly productsService = inject(ProductsService);
  private readonly notifications = inject(NotificationService);
  private readonly permissions = inject(PermissionService);

  protected readonly categories = this.categoriesService.categories;
  protected readonly products = this.productsService.products;
  protected readonly searchTerm = signal('');
  protected readonly page = signal(1);
  protected readonly pageSize = 6;
  protected readonly pendingDelete = signal<Category | null>(null);
  protected readonly selectedCategory = signal<Category | null>(null);

  protected readonly canCreate = computed(() => this.permissions.hasPermission('Categories.Create'));
  protected readonly canEdit = computed(() => this.permissions.hasPermission('Categories.Edit'));
  protected readonly canDelete = computed(() => this.permissions.hasPermission('Categories.Delete'));

  protected readonly filteredCategories = computed(() => {
    const search = this.searchTerm().trim().toLocaleLowerCase();
    return this.categories().filter(category => {
      const matchesSearch = !search ||
        Object.values(category.name).some(value => value.toLocaleLowerCase().includes(search));
      return matchesSearch;
    });
  });

  protected readonly totalPages = computed(() => Math.max(1, Math.ceil(this.filteredCategories().length / this.pageSize)));
  protected readonly visibleCategories = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.filteredCategories().slice(start, start + this.pageSize);
  });

  protected readonly firstVisible = computed(() => this.filteredCategories().length ? (this.page() - 1) * this.pageSize + 1 : 0);
  protected readonly lastVisible = computed(() => Math.min(this.page() * this.pageSize, this.filteredCategories().length));

  protected text(key: CategoriesCopyKey): string {
    return CATEGORIES_COPY[this.i18n.language()][key];
  }

  protected productCount(categoryId: string): number {
    return this.products().filter(product => product.categoryId === categoryId).length;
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

  protected confirmDeleteCategory(category: Category): void {
    this.pendingDelete.set(category);
  }

  protected deleteCategory(): void {
    const category = this.pendingDelete();
    if (!category) {
      return;
    }
    const success = this.categoriesService.delete(category.id);
    this.pendingDelete.set(null);
    if (success) {
      this.notifications.success(this.text('deleted'));
      this.goToPage(this.page());
    } else {
      this.notifications.success(this.text('cannotDelete'));
    }
  }

  protected viewCategory(category: Category): void {
    this.selectedCategory.set(category);
  }

  protected closeDetails(): void {
    this.selectedCategory.set(null);
  }
}

import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucidePlus, LucideSearch, LucidePencil, LucideTrash2, LucideSlidersHorizontal, LucideLayoutList } from '@lucide/angular';
import { AdminLanguageService } from '../admin-language.service';
import { ConfirmDialog } from '../access-control/shared/components/confirm-dialog';
import { HasPermissionDirective } from '../access-control/directives/has-permission.directive';
import { NotificationService } from '../access-control/services/notification.service';
import { PermissionService } from '../access-control/services/permission.service';
import { ATTRIBUTES_COPY, type AttributesCopyKey } from './attributes.copy';
import { AttributesService } from './attributes.service';
import { ProductsService } from '../products/products.service';
import type { Attribute } from '../products/product.models';

@Component({
  selector: 'app-attribute-list-page',
  standalone: true,
  imports: [RouterLink, HasPermissionDirective, ConfirmDialog, LucidePlus, LucideSearch, LucidePencil, LucideTrash2, LucideSlidersHorizontal, LucideLayoutList],
  templateUrl: './attribute-list-page.html',
  styleUrl: './attribute-list-page.css'
})
export class AttributeListPage {
  protected readonly i18n = inject(AdminLanguageService);
  private readonly attributesService = inject(AttributesService);
  private readonly productsService = inject(ProductsService);
  private readonly notifications = inject(NotificationService);
  private readonly permissions = inject(PermissionService);

  protected readonly attributes = this.attributesService.attributes;
  protected readonly products = this.productsService.products;
  protected readonly searchTerm = signal('');
  protected readonly page = signal(1);
  protected readonly pageSize = 6;
  protected readonly pendingDelete = signal<Attribute | null>(null);
  protected readonly selectedAttribute = signal<Attribute | null>(null);

  protected readonly canCreate = computed(() => this.permissions.hasPermission('Attributes.Create'));
  protected readonly canEdit = computed(() => this.permissions.hasPermission('Attributes.Edit'));
  protected readonly canDelete = computed(() => this.permissions.hasPermission('Attributes.Delete'));

  protected readonly filteredAttributes = computed(() => {
    const search = this.searchTerm().trim().toLocaleLowerCase();
    return this.attributes().filter(attribute => {
      const matchesSearch = !search ||
        Object.values(attribute.name).some(value => value.toLocaleLowerCase().includes(search));
      return matchesSearch;
    });
  });

  protected readonly totalPages = computed(() => Math.max(1, Math.ceil(this.filteredAttributes().length / this.pageSize)));
  protected readonly visibleAttributes = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.filteredAttributes().slice(start, start + this.pageSize);
  });

  protected readonly firstVisible = computed(() => this.filteredAttributes().length ? (this.page() - 1) * this.pageSize + 1 : 0);
  protected readonly lastVisible = computed(() => Math.min(this.page() * this.pageSize, this.filteredAttributes().length));

  protected text(key: AttributesCopyKey): string {
    return ATTRIBUTES_COPY[this.i18n.language()][key];
  }

  protected productCount(attributeId: string): number {
    return this.products().filter(product => product.attributes?.[attributeId] !== undefined).length;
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

  protected confirmDeleteAttribute(attribute: Attribute): void {
    this.pendingDelete.set(attribute);
  }

  protected deleteAttribute(): void {
    const attribute = this.pendingDelete();
    if (!attribute) {
      return;
    }
    const success = this.attributesService.delete(attribute.id);
    this.pendingDelete.set(null);
    if (success) {
      this.notifications.success(this.text('deleted'));
      this.goToPage(this.page());
    } else {
      this.notifications.success(this.text('cannotDelete'));
    }
  }

  protected viewAttribute(attribute: Attribute): void {
    this.selectedAttribute.set(attribute);
  }

  protected closeDetails(): void {
    this.selectedAttribute.set(null);
  }

  protected typeLabel(type: Attribute['type']): string {
    const labels: Record<Attribute['type'], AttributesCopyKey> = {
      text: 'typeText',
      select: 'typeSelect',
      'multi-select': 'typeMultiSelect'
    };
    return this.text(labels[type]);
  }

  protected valueList(attribute: Attribute): string {
    if (!attribute.values.length) {
      return this.text('notApplicable');
    }
    return attribute.values.map(v => v.value[this.i18n.language()]).join(', ');
  }
}

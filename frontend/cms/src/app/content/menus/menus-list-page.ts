import { Component, computed, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideEye, LucideListTree, LucideMenu, LucidePencil, LucidePlus, LucidePower, LucideSearch, LucideTrash2 } from '@lucide/angular';
import { AdminLanguageService } from '../../admin-language.service';
import { ConfirmDialog } from '../../access-control/shared/components/confirm-dialog';
import { HasPermissionDirective } from '../../access-control/directives/has-permission.directive';
import { NotificationService } from '../../access-control/services/notification.service';
import type { Menu, MenuStatusFilter } from './menu.models';
import { flattenMenuTree } from './menu-item.utils';
import { MENUS_COPY, type MenusCopyKey } from './menus.copy';
import { MenusService } from './menus.service';

@Component({
  selector: 'app-menus-list-page',
  standalone: true,
  imports: [RouterLink, HasPermissionDirective, ConfirmDialog, LucideEye, LucideListTree, LucideMenu, LucidePencil, LucidePlus, LucidePower, LucideSearch, LucideTrash2],
  templateUrl: './menus-list-page.html',
  styleUrl: './menus-list-page.css'
})
export class MenusListPage {
  protected readonly i18n = inject(AdminLanguageService);
  private readonly menusService = inject(MenusService);
  private readonly notifications = inject(NotificationService);

  protected readonly menus = this.menusService.menus;
  protected readonly searchTerm = signal('');
  protected readonly statusFilter = signal<MenuStatusFilter>('all');
  protected readonly page = signal(1);
  protected readonly pageSize = 10;
  protected readonly pendingDelete = signal<Menu | null>(null);
  protected readonly selectedMenu = signal<Menu | null>(null);

  protected readonly filteredMenus = computed(() => {
    const search = this.searchTerm().trim().toLocaleLowerCase();
    const status = this.statusFilter();
    return this.menus().filter(menu => {
      const matchesSearch = !search ||
        menu.name.toLocaleLowerCase().includes(search) ||
        menu.description.toLocaleLowerCase().includes(search);
      const matchesStatus = status === 'all' || menu.status === status;
      return matchesSearch && matchesStatus;
    });
  });

  protected readonly totalPages = computed(() => Math.max(1, Math.ceil(this.filteredMenus().length / this.pageSize)));
  protected readonly visibleMenus = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.filteredMenus().slice(start, start + this.pageSize);
  });
  protected readonly firstVisible = computed(() => this.filteredMenus().length ? (this.page() - 1) * this.pageSize + 1 : 0);
  protected readonly lastVisible = computed(() => Math.min(this.page() * this.pageSize, this.filteredMenus().length));
  protected readonly hasActiveFilters = computed(() => this.searchTerm() !== '' || this.statusFilter() !== 'all');
  protected readonly detailItems = computed(() => {
    const menu = this.selectedMenu();
    return menu ? flattenMenuTree(menu.items) : [];
  });

  constructor() {
    effect(() => {
      const lastPage = this.totalPages();
      if (this.page() > lastPage) {
        this.page.set(lastPage);
      }
    });
  }

  protected text(key: MenusCopyKey): string {
    return MENUS_COPY[this.i18n.language()][key];
  }

  protected formatDate(value: string): string {
    return new Intl.DateTimeFormat(this.locale(), {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(new Date(value));
  }

  protected updateSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
    this.page.set(1);
  }

  protected updateStatusFilter(event: Event): void {
    this.statusFilter.set((event.target as HTMLSelectElement).value as MenuStatusFilter);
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

  protected toggleStatus(menu: Menu): void {
    const nextStatus = menu.status === 'active' ? 'inactive' : 'active';
    const updated = this.menusService.setStatus(menu.id, nextStatus);
    if (updated) {
      this.selectedMenu.set(this.selectedMenu()?.id === updated.id ? updated : this.selectedMenu());
      this.notifications.success(this.text(updated.status === 'active' ? 'activatedNotice' : 'deactivatedNotice'));
    }
  }

  protected confirmDeleteMenu(menu: Menu): void {
    this.pendingDelete.set(menu);
  }

  protected deleteMenu(): void {
    const menu = this.pendingDelete();
    if (!menu) {
      return;
    }
    const success = this.menusService.delete(menu.id);
    this.pendingDelete.set(null);
    if (success) {
      if (this.selectedMenu()?.id === menu.id) {
        this.selectedMenu.set(null);
      }
      this.notifications.success(this.text('deleted'));
    }
  }

  private locale(): string {
    return { en: 'en-US', fa: 'fa-IR', de: 'de-DE', ar: 'ar-SA' }[this.i18n.language()];
  }
}

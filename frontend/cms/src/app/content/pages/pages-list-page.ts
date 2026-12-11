import { Component, computed, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideFileText, LucidePencil, LucidePlus, LucidePower, LucideSearch, LucideTrash2 } from '@lucide/angular';
import { AdminLanguageService } from '../../admin-language.service';
import { ConfirmDialog } from '../../access-control/shared/components/confirm-dialog';
import { HasPermissionDirective } from '../../access-control/directives/has-permission.directive';
import { NotificationService } from '../../access-control/services/notification.service';
import type { CmsPage, PageStatusFilter } from './page.models';
import { PAGES_COPY, type PagesCopyKey } from './pages.copy';
import { PagesService } from './pages.service';

@Component({
  selector: 'app-pages-list-page',
  standalone: true,
  imports: [RouterLink, HasPermissionDirective, ConfirmDialog, LucideFileText, LucidePencil, LucidePlus, LucidePower, LucideSearch, LucideTrash2],
  templateUrl: './pages-list-page.html',
  styleUrl: './pages-list-page.css'
})
export class PagesListPage {
  protected readonly i18n = inject(AdminLanguageService);
  private readonly pagesService = inject(PagesService);
  private readonly notifications = inject(NotificationService);

  protected readonly pages = this.pagesService.pages;
  protected readonly searchTerm = signal('');
  protected readonly statusFilter = signal<PageStatusFilter>('all');
  protected readonly page = signal(1);
  protected readonly pageSize = 10;
  protected readonly pendingDelete = signal<CmsPage | null>(null);

  protected readonly filteredPages = computed(() => {
    const search = this.searchTerm().trim().toLocaleLowerCase();
    const status = this.statusFilter();
    return this.pages().filter(page => {
      const matchesSearch = !search ||
        page.title.toLocaleLowerCase().includes(search) ||
        page.slug.toLocaleLowerCase().includes(search);
      const matchesStatus = status === 'all' || page.status === status;
      return matchesSearch && matchesStatus;
    });
  });

  protected readonly totalPages = computed(() => Math.max(1, Math.ceil(this.filteredPages().length / this.pageSize)));
  protected readonly visiblePages = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.filteredPages().slice(start, start + this.pageSize);
  });
  protected readonly firstVisible = computed(() => this.filteredPages().length ? (this.page() - 1) * this.pageSize + 1 : 0);
  protected readonly lastVisible = computed(() => Math.min(this.page() * this.pageSize, this.filteredPages().length));

  protected readonly hasActiveFilters = computed(() =>
    this.searchTerm() !== '' || this.statusFilter() !== 'all'
  );

  constructor() {
    effect(() => {
      const lastPage = this.totalPages();
      if (this.page() > lastPage) {
        this.page.set(lastPage);
      }
    });
  }

  protected text(key: PagesCopyKey): string {
    return PAGES_COPY[this.i18n.language()][key];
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
    this.statusFilter.set((event.target as HTMLSelectElement).value as PageStatusFilter);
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

  protected toggleStatus(page: CmsPage): void {
    const nextStatus = page.status === 'published' ? 'draft' : 'published';
    const updated = this.pagesService.setStatus(page.id, nextStatus);
    if (updated) {
      this.notifications.success(this.text(updated.status === 'published' ? 'publishedNotice' : 'unpublishedNotice'));
    }
  }

  protected confirmDeletePage(page: CmsPage): void {
    this.pendingDelete.set(page);
  }

  protected deletePage(): void {
    const page = this.pendingDelete();
    if (!page) {
      return;
    }
    const success = this.pagesService.delete(page.id);
    this.pendingDelete.set(null);
    if (success) {
      this.notifications.success(this.text('deleted'));
    }
  }

  private locale(): string {
    return { en: 'en-US', fa: 'fa-IR', de: 'de-DE', ar: 'ar-SA' }[this.i18n.language()];
  }
}

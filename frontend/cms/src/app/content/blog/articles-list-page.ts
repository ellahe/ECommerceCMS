import { Component, computed, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideEye, LucideNewspaper, LucidePencil, LucidePlus, LucidePower, LucideSearch, LucideTrash2 } from '@lucide/angular';
import { AdminLanguageService } from '../../admin-language.service';
import { ConfirmDialog } from '../../access-control/shared/components/confirm-dialog';
import { HasPermissionDirective } from '../../access-control/directives/has-permission.directive';
import { NotificationService } from '../../access-control/services/notification.service';
import { ARTICLE_CATEGORIES, type Article, type ArticleCategory, type ArticleStatusFilter } from './article.models';
import { BLOG_COPY, type BlogCopyKey } from './articles.copy';
import { ArticlesService } from './articles.service';

@Component({
  selector: 'app-articles-list-page',
  standalone: true,
  imports: [RouterLink, HasPermissionDirective, ConfirmDialog, LucideEye, LucideNewspaper, LucidePencil, LucidePlus, LucidePower, LucideSearch, LucideTrash2],
  templateUrl: './articles-list-page.html',
  styleUrl: './articles-list-page.css'
})
export class ArticlesListPage {
  protected readonly i18n = inject(AdminLanguageService);
  private readonly articlesService = inject(ArticlesService);
  private readonly notifications = inject(NotificationService);

  protected readonly articles = this.articlesService.articles;
  protected readonly categories = ARTICLE_CATEGORIES;
  protected readonly searchTerm = signal('');
  protected readonly statusFilter = signal<ArticleStatusFilter>('all');
  protected readonly categoryFilter = signal<'all' | ArticleCategory>('all');
  protected readonly page = signal(1);
  protected readonly pageSize = 10;
  protected readonly pendingDelete = signal<Article | null>(null);
  protected readonly selectedArticle = signal<Article | null>(null);

  protected readonly filteredArticles = computed(() => {
    const search = this.searchTerm().trim().toLocaleLowerCase();
    const status = this.statusFilter();
    const category = this.categoryFilter();
    return this.articles().filter(article => {
      const matchesSearch = !search ||
        article.title.toLocaleLowerCase().includes(search) ||
        article.slug.toLocaleLowerCase().includes(search);
      const matchesStatus = status === 'all' || article.status === status;
      const matchesCategory = category === 'all' || article.category === category;
      return matchesSearch && matchesStatus && matchesCategory;
    });
  });

  protected readonly totalPages = computed(() => Math.max(1, Math.ceil(this.filteredArticles().length / this.pageSize)));
  protected readonly visibleArticles = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.filteredArticles().slice(start, start + this.pageSize);
  });
  protected readonly firstVisible = computed(() => this.filteredArticles().length ? (this.page() - 1) * this.pageSize + 1 : 0);
  protected readonly lastVisible = computed(() => Math.min(this.page() * this.pageSize, this.filteredArticles().length));

  protected readonly hasActiveFilters = computed(() =>
    this.searchTerm() !== '' || this.statusFilter() !== 'all' || this.categoryFilter() !== 'all'
  );

  constructor() {
    effect(() => {
      const lastPage = this.totalPages();
      if (this.page() > lastPage) {
        this.page.set(lastPage);
      }
    });
  }

  protected text(key: BlogCopyKey): string {
    return BLOG_COPY[this.i18n.language()][key];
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
    this.statusFilter.set((event.target as HTMLSelectElement).value as ArticleStatusFilter);
    this.page.set(1);
  }

  protected updateCategoryFilter(event: Event): void {
    this.categoryFilter.set((event.target as HTMLSelectElement).value as 'all' | ArticleCategory);
    this.page.set(1);
  }

  protected clearFilters(): void {
    this.searchTerm.set('');
    this.statusFilter.set('all');
    this.categoryFilter.set('all');
    this.page.set(1);
  }

  protected goToPage(page: number): void {
    this.page.set(Math.min(Math.max(page, 1), this.totalPages()));
  }

  protected toggleStatus(article: Article): void {
    const nextStatus = article.status === 'published' ? 'draft' : 'published';
    const updated = this.articlesService.setStatus(article.id, nextStatus);
    if (updated) {
      this.notifications.success(this.text(updated.status === 'published' ? 'publishedNotice' : 'unpublishedNotice'));
    }
  }

  protected confirmDeleteArticle(article: Article): void {
    this.pendingDelete.set(article);
  }

  protected deleteArticle(): void {
    const article = this.pendingDelete();
    if (!article) {
      return;
    }
    const success = this.articlesService.delete(article.id);
    this.pendingDelete.set(null);
    if (success) {
      this.notifications.success(this.text('deleted'));
    }
  }

  private locale(): string {
    return { en: 'en-US', fa: 'fa-IR', de: 'de-DE', ar: 'ar-SA' }[this.i18n.language()];
  }
}

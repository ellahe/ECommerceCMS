import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideCircleCheck, LucideCircleX, LucidePackageSearch, LucideSearch, LucideStar } from '@lucide/angular';
import { AdminLanguageService } from '../admin-language.service';
import type { AdminLanguage } from '../navigation/admin-menu.config';
import { ConfirmDialog } from '../access-control/shared/components/confirm-dialog';
import { HasPermissionDirective } from '../access-control/directives/has-permission.directive';
import { NotificationService } from '../access-control/services/notification.service';
import { PermissionService } from '../access-control/services/permission.service';
import { PRODUCT_REVIEWS_COPY, type ProductReviewsCopyKey } from './product-reviews.copy';
import type { ProductReview, ProductReviewRatingFilter, ProductReviewStatus, ProductReviewStatusFilter } from './product-review.models';
import { ProductReviewsService } from './product-reviews.service';

interface PendingReviewAction {
  review: ProductReview;
  action: 'approve' | 'reject';
}

@Component({
  selector: 'app-product-review-list-page',
  standalone: true,
  imports: [RouterLink, HasPermissionDirective, ConfirmDialog, LucideCircleCheck, LucideCircleX, LucidePackageSearch, LucideSearch, LucideStar],
  templateUrl: './product-review-list-page.html',
  styleUrl: './product-review-list-page.css'
})
export class ProductReviewListPage {
  protected readonly i18n = inject(AdminLanguageService);
  private readonly reviewsService = inject(ProductReviewsService);
  private readonly notifications = inject(NotificationService);
  private readonly permissions = inject(PermissionService);
  private readonly locales: Record<AdminLanguage, string> = { en: 'en-US', fa: 'fa-IR', de: 'de-DE', ar: 'ar-SA' };

  protected readonly reviews = this.reviewsService.reviews;
  protected readonly searchTerm = signal('');
  protected readonly statusFilter = signal<ProductReviewStatusFilter>('all');
  protected readonly ratingFilter = signal<ProductReviewRatingFilter>('all');
  protected readonly ratings = [5, 4, 3, 2, 1] as const;
  protected readonly page = signal(1);
  protected readonly pageSize = 6;
  protected readonly pendingAction = signal<PendingReviewAction | null>(null);
  protected readonly selectedReview = signal<ProductReview | null>(null);
  protected readonly canModerate = computed(() => this.permissions.hasPermission('Products.Edit'));

  protected readonly filteredReviews = computed(() => {
    const search = this.searchTerm().trim().toLocaleLowerCase();
    const status = this.statusFilter();
    const rating = this.ratingFilter();
    return this.reviews().filter(review => {
      const matchesSearch = !search || [
        ...Object.values(review.productName),
        review.customerName,
        review.title,
        review.comment
      ].some(value => value.toLocaleLowerCase().includes(search));
      const matchesStatus = status === 'all' || review.status === status;
      const matchesRating = rating === 'all' || review.rating === rating;
      return matchesSearch && matchesStatus && matchesRating;
    });
  });

  protected readonly hasActiveFilters = computed(() =>
    this.searchTerm() !== '' || this.statusFilter() !== 'all' || this.ratingFilter() !== 'all'
  );

  protected readonly totalPages = computed(() => Math.max(1, Math.ceil(this.filteredReviews().length / this.pageSize)));
  protected readonly visibleReviews = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.filteredReviews().slice(start, start + this.pageSize);
  });
  protected readonly firstVisible = computed(() => this.filteredReviews().length ? (this.page() - 1) * this.pageSize + 1 : 0);
  protected readonly lastVisible = computed(() => Math.min(this.page() * this.pageSize, this.filteredReviews().length));

  protected text(key: ProductReviewsCopyKey): string {
    return PRODUCT_REVIEWS_COPY[this.i18n.language()][key];
  }

  protected statusLabel(status: ProductReviewStatus): string {
    const key: ProductReviewsCopyKey = status === 'pending' ? 'statusPending' : status === 'approved' ? 'statusApproved' : 'statusRejected';
    return this.text(key);
  }

  protected formatDate(value: string): string {
    return new Intl.DateTimeFormat(this.locales[this.i18n.language()], { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(value));
  }

  protected updateSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
    this.page.set(1);
  }

  protected updateStatusFilter(event: Event): void {
    this.statusFilter.set((event.target as HTMLSelectElement).value as ProductReviewStatusFilter);
    this.page.set(1);
  }

  protected updateRatingFilter(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.ratingFilter.set(value === 'all' ? 'all' : Number(value) as ProductReviewRatingFilter);
    this.page.set(1);
  }

  protected clearFilters(): void {
    this.searchTerm.set('');
    this.statusFilter.set('all');
    this.ratingFilter.set('all');
    this.page.set(1);
  }

  protected goToPage(page: number): void {
    this.page.set(Math.min(Math.max(page, 1), this.totalPages()));
  }

  protected confirmAction(review: ProductReview, action: PendingReviewAction['action']): void {
    this.pendingAction.set({ review, action });
  }

  protected applyAction(): void {
    const pending = this.pendingAction();
    if (!pending) {
      return;
    }

    const updated = pending.action === 'approve'
      ? this.reviewsService.approve(pending.review.id)
      : this.reviewsService.reject(pending.review.id);
    this.pendingAction.set(null);

    if (updated) {
      this.notifications.success(this.text(pending.action === 'approve' ? 'approvedLocally' : 'rejectedLocally'));
      if (this.selectedReview()?.id === updated.id) {
        this.selectedReview.set(updated);
      }
      this.goToPage(this.page());
    }
  }

  protected viewReview(review: ProductReview): void {
    this.selectedReview.set(review);
  }

  protected closeDetails(): void {
    this.selectedReview.set(null);
  }
}

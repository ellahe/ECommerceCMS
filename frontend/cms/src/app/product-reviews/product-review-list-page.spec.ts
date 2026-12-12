import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AdminLanguageService } from '../admin-language.service';
import { NotificationService } from '../access-control/services/notification.service';
import { PermissionService } from '../access-control/services/permission.service';
import type { ProductReview, ProductReviewRatingFilter, ProductReviewStatusFilter } from './product-review.models';
import { ProductReviewListPage } from './product-review-list-page';
import { ProductReviewsService } from './product-reviews.service';

interface PendingAction {
  review: ProductReview;
  action: 'approve' | 'reject';
}

interface ReviewPageInternals {
  reviews: () => ProductReview[];
  filteredReviews: () => ProductReview[];
  searchTerm: { (): string; set: (value: string) => void };
  statusFilter: { (): ProductReviewStatusFilter; set: (value: ProductReviewStatusFilter) => void };
  ratingFilter: { (): ProductReviewRatingFilter; set: (value: ProductReviewRatingFilter) => void };
  page: { (): number; set: (value: number) => void };
  totalPages: () => number;
  pendingAction: () => PendingAction | null;
  selectedReview: () => ProductReview | null;
  confirmAction: (review: ProductReview, action: PendingAction['action']) => void;
  applyAction: () => void;
  viewReview: (review: ProductReview) => void;
  closeDetails: () => void;
  clearFilters: () => void;
}

const createPage = async () => {
  await TestBed.configureTestingModule({
    imports: [ProductReviewListPage],
    providers: [provideRouter([])]
  }).compileComponents();
  const fixture = TestBed.createComponent(ProductReviewListPage);
  fixture.detectChanges();
  return fixture;
};

const internals = (fixture: Awaited<ReturnType<typeof createPage>>) =>
  fixture.componentInstance as unknown as ReviewPageInternals;

describe('ProductReviewListPage', () => {
  beforeEach(() => TestBed.resetTestingModule());

  it('populates review rows from ProductReviewsService with product, customer, comment, and status', async () => {
    const fixture = await createPage();
    const service = TestBed.inject(ProductReviewsService);
    const page = internals(fixture);
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelectorAll('tbody tr')).toHaveLength(6);
    expect(page.reviews()).toHaveLength(service.reviews().length);
    expect(page.reviews).toBe(service.reviews);
    expect(compiled.querySelector('.review-cell')?.textContent).toContain('Nava Wireless Headphones');
    expect(compiled.querySelector('.customer-cell')?.textContent).toContain('سارا احمدی');
    expect(compiled.querySelector('.comment-cell')?.textContent).toContain('battery');
    expect(compiled.querySelector('.status-badge')?.textContent).toContain('Pending');
  });

  it('filters reviews by search term across product, customer, and comment text', async () => {
    const fixture = await createPage();
    const page = internals(fixture);
    const compiled = fixture.nativeElement as HTMLElement;
    const searchInput = compiled.querySelector('input[type="search"]') as HTMLInputElement;

    searchInput.value = 'نیما';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(page.filteredReviews()).toHaveLength(1);
    expect(page.filteredReviews()[0].customerName).toBe('نیما مرادی');

    searchInput.value = 'Wooden Desk Lamp';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(page.filteredReviews()).toHaveLength(1);
    expect(page.filteredReviews()[0].productId).toBe('product-002');

    searchInput.value = 'fountain ink';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(page.filteredReviews()).toHaveLength(1);
    expect(page.filteredReviews()[0].id).toBe('review-005');
  });

  it('filters reviews by moderation status', async () => {
    const fixture = await createPage();
    const page = internals(fixture);

    page.statusFilter.set('rejected');
    fixture.detectChanges();

    expect(page.filteredReviews().length).toBeGreaterThan(0);
    expect(page.filteredReviews().every(review => review.status === 'rejected')).toBe(true);
  });

  it('filters reviews by rating', async () => {
    const fixture = await createPage();
    const page = internals(fixture);
    const compiled = fixture.nativeElement as HTMLElement;
    const ratingSelect = compiled.querySelectorAll('select')[1] as HTMLSelectElement;

    ratingSelect.value = '5';
    ratingSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(page.ratingFilter()).toBe(5);
    expect(page.filteredReviews()).toHaveLength(3);
    expect(page.filteredReviews().every(review => review.rating === 5)).toBe(true);
  });

  it('paginates results and clears all filters', async () => {
    const fixture = await createPage();
    const page = internals(fixture);
    const compiled = fixture.nativeElement as HTMLElement;

    expect(page.totalPages()).toBe(2);
    expect(compiled.querySelectorAll('tbody tr')).toHaveLength(6);

    page.page.set(2);
    fixture.detectChanges();
    expect(compiled.querySelectorAll('tbody tr')).toHaveLength(3);

    page.searchTerm.set('نوا');
    page.statusFilter.set('pending');
    page.ratingFilter.set(5);
    fixture.detectChanges();
    expect(page.filteredReviews()).toHaveLength(1);

    page.clearFilters();
    fixture.detectChanges();

    expect(page.searchTerm()).toBe('');
    expect(page.statusFilter()).toBe('all');
    expect(page.ratingFilter()).toBe('all');
    expect(page.page()).toBe(1);
    expect(page.filteredReviews()).toHaveLength(9);
  });

  it('approves a review through the shared confirmation flow', async () => {
    const fixture = await createPage();
    const service = TestBed.inject(ProductReviewsService);
    const notifications = TestBed.inject(NotificationService);
    const page = internals(fixture);
    const review = service.getById('review-001')!;

    page.confirmAction(review, 'approve');
    expect(page.pendingAction()?.action).toBe('approve');

    page.applyAction();
    fixture.detectChanges();

    expect(service.getById('review-001')?.status).toBe('approved');
    expect(page.pendingAction()).toBeNull();
    expect(notifications.current()?.message).toBe('Review approved locally.');
  });

  it('rejects a review through the shared confirmation flow', async () => {
    const fixture = await createPage();
    const service = TestBed.inject(ProductReviewsService);
    const page = internals(fixture);

    page.confirmAction(service.getById('review-004')!, 'reject');
    page.applyAction();
    fixture.detectChanges();

    expect(service.getById('review-004')?.status).toBe('rejected');
  });

  it('opens and closes the review details dialog with the full review content', async () => {
    const fixture = await createPage();
    const service = TestBed.inject(ProductReviewsService);
    const page = internals(fixture);
    const compiled = fixture.nativeElement as HTMLElement;

    page.viewReview(service.getById('review-001')!);
    fixture.detectChanges();

    expect(page.selectedReview()?.id).toBe('review-001');
    const dialogText = compiled.querySelector('[role="dialog"]')?.textContent;
    expect(dialogText).toContain('Excellent battery life');
    expect(dialogText).toContain('Nava Wireless Headphones');
    expect(dialogText).toContain('سارا احمدی');
    expect(dialogText).toContain('The battery easily lasts a full day');

    page.closeDetails();
    fixture.detectChanges();

    expect(page.selectedReview()).toBeNull();
    expect(compiled.querySelector('[role="dialog"]')).toBeNull();
  });

  it('hides moderation actions from users without Products.Edit', async () => {
    const fixture = await createPage();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('.approve-action')).toBeTruthy();
    expect(compiled.querySelector('.danger-action')).toBeTruthy();

    TestBed.inject(PermissionService).setMockUser('user-003');
    fixture.detectChanges();

    expect(compiled.querySelector('.approve-action')).toBeNull();
    expect(compiled.querySelector('.danger-action')).toBeNull();
    expect(compiled.querySelector('.row-actions .cms-icon-action')).toBeTruthy();
  });

  it('switches page copy and direction for English, Persian, German, and Arabic', async () => {
    const fixture = await createPage();
    const i18n = TestBed.inject(AdminLanguageService);
    const compiled = fixture.nativeElement as HTMLElement;

    const cases = [
      { language: 'en', direction: 'ltr', title: 'Product Reviews' },
      { language: 'fa', direction: 'rtl', title: 'نظرات محصولات' },
      { language: 'de', direction: 'ltr', title: 'Produktbewertungen' },
      { language: 'ar', direction: 'rtl', title: 'تقييمات المنتجات' }
    ] as const;

    for (const testCase of cases) {
      i18n.language.set(testCase.language);
      fixture.detectChanges();

      expect(compiled.querySelector('main')?.getAttribute('dir')).toBe(testCase.direction);
      expect(compiled.querySelector('h1')?.textContent).toContain(testCase.title);
    }
  });
});

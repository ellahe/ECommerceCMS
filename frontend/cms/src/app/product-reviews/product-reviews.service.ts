import { Injectable, signal } from '@angular/core';
import type { ProductReview, ProductReviewStatus } from './product-review.models';
import { MOCK_PRODUCT_REVIEWS } from './product-reviews.mock';

@Injectable({ providedIn: 'root' })
export class ProductReviewsService {
  private readonly reviewState = signal<ProductReview[]>(
    MOCK_PRODUCT_REVIEWS.map(review => ({ ...review, productName: { ...review.productName } }))
  );
  readonly reviews = this.reviewState.asReadonly();

  getById(id: string): ProductReview | undefined {
    return this.reviewState().find(review => review.id === id);
  }

  setStatus(id: string, status: ProductReviewStatus): ProductReview | undefined {
    let updated: ProductReview | undefined;
    this.reviewState.update(reviews => reviews.map(review => {
      if (review.id !== id) {
        return review;
      }
      updated = { ...review, status };
      return updated;
    }));
    return updated;
  }

  approve(id: string): ProductReview | undefined {
    return this.setStatus(id, 'approved');
  }

  reject(id: string): ProductReview | undefined {
    return this.setStatus(id, 'rejected');
  }
}

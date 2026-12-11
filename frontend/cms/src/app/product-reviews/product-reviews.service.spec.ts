import { TestBed } from '@angular/core/testing';
import { MOCK_CUSTOMERS } from '../customers/customers.mock';
import { MOCK_PRODUCTS } from '../products/product-mock-data';
import { ProductReviewsService } from './product-reviews.service';

describe('ProductReviewsService', () => {
  let service: ProductReviewsService;

  beforeEach(() => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    service = TestBed.inject(ProductReviewsService);
  });

  it('seeds in-memory state from mock reviews', () => {
    expect(service.reviews().length).toBeGreaterThan(0);
    expect(service.getById('review-001')?.status).toBe('pending');
  });

  it('references products and customers from the existing mock modules', () => {
    const productIds = new Set(MOCK_PRODUCTS.map(product => product.id));
    const customerIds = new Set(MOCK_CUSTOMERS.map(customer => customer.id));

    for (const review of service.reviews()) {
      expect(productIds.has(review.productId)).toBe(true);
      expect(customerIds.has(review.customerId)).toBe(true);
    }
  });

  it('approves a review', () => {
    const updated = service.approve('review-001');

    expect(updated?.status).toBe('approved');
    expect(service.getById('review-001')?.status).toBe('approved');
  });

  it('rejects a review', () => {
    const updated = service.reject('review-001');

    expect(updated?.status).toBe('rejected');
    expect(service.getById('review-001')?.status).toBe('rejected');
  });

  it('sets any supported status through setStatus', () => {
    expect(service.setStatus('review-002', 'pending')?.status).toBe('pending');
    expect(service.getById('review-002')?.status).toBe('pending');
  });

  it('returns undefined for an unknown review id', () => {
    expect(service.getById('missing-review')).toBeUndefined();
    expect(service.approve('missing-review')).toBeUndefined();
    expect(service.reject('missing-review')).toBeUndefined();
  });
});

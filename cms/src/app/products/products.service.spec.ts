import { TestBed } from '@angular/core/testing';
import type { ProductDraft } from './product.models';
import { ProductsService } from './products.service';

const createDraft = (overrides: Partial<ProductDraft> = {}): ProductDraft => ({
  name: 'چراغ رومیزی جدید',
  sku: 'LAMP-2042',
  categoryId: 'home',
  brandId: null,
  type: 'physical',
  shortDescription: '',
  fullDescription: '',
  regularPrice: 245000,
  salePrice: null,
  purchasePrice: null,
  currency: 'IRR',
  inventory: { quantity: 5, minimumQuantity: 1, warehouseId: 'tehran', status: 'in-stock' },
  mainImage: null,
  galleryImages: [],
  publicationStatus: 'draft',
  showOnHomepage: false,
  featured: false,
  ...overrides
});

describe('ProductsService', () => {
  let products: ProductsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    products = TestBed.inject(ProductsService);
  });

  it('creates, updates, and deletes products in the shared signal store', () => {
    const created = products.create(createDraft());
    expect(products.getById(created.id)?.name).toBe('چراغ رومیزی جدید');

    products.update(created.id, createDraft({ name: 'چراغ ویرایش‌شده', publicationStatus: 'published' }));
    expect(products.getById(created.id)?.name).toBe('چراغ ویرایش‌شده');
    expect(products.getById(created.id)?.publicationStatus).toBe('published');

    expect(products.delete(created.id)).toBe(true);
    expect(products.getById(created.id)).toBeUndefined();
  });

  it('checks SKU uniqueness against the live product catalog and supports edit exclusions', () => {
    expect(products.skuExists(' nava-1001 ')).toBe(true);
    const product = products.getById('product-001');
    expect(products.skuExists('NAVA-1001', product?.id)).toBe(false);
    expect(products.skuExists('LAMP-2042')).toBe(false);
  });

  it('updates publication status without replacing other product fields', () => {
    const before = products.getById('product-001');
    products.setPublicationStatus('product-001', 'draft');
    const after = products.getById('product-001');

    expect(after?.publicationStatus).toBe('draft');
    expect(after?.name).toBe(before?.name);
  });
});

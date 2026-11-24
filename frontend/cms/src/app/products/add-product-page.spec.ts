import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AddProductPage } from './add-product-page';
import { ProductsService } from './products.service';
import { CategoriesService } from '../categories/categories.service';
import type { CategoryDraft } from './product.models';

const createPage = async () => {
  await TestBed.configureTestingModule({
    imports: [AddProductPage],
    providers: [provideRouter([])]
  }).compileComponents();
  const fixture = TestBed.createComponent(AddProductPage);
  fixture.detectChanges();
  return fixture;
};

describe('AddProductPage', () => {
  beforeEach(() => TestBed.resetTestingModule());

  it('starts with required fields invalid and inventory visible for physical products', async () => {
    const fixture = await createPage();
    const page = fixture.componentInstance as unknown as {
      form: { invalid: boolean };
      showInventory: () => boolean;
    };

    expect(page.form.invalid).toBe(true);
    expect(page.showInventory()).toBe(true);
    expect((fixture.nativeElement as HTMLElement).querySelector('#inventory-heading')?.textContent).toContain('Inventory');
  });

  it('calculates the discount and hides inventory for digital products', async () => {
    const fixture = await createPage();
    const page = fixture.componentInstance as unknown as {
      form: { controls: Record<string, { setValue: (value: unknown) => void }> };
      discountPercent: () => number | null;
      showInventory: () => boolean;
    };
    page.form.controls['regularPrice'].setValue(120000);
    page.form.controls['salePrice'].setValue(90000);
    page.form.controls['productType'].setValue('digital');
    fixture.detectChanges();

    expect(page.discountPercent()).toBe(25);
    expect(page.showInventory()).toBe(false);
    expect((fixture.nativeElement as HTMLElement).querySelector('#inventory-heading')).toBeNull();
  });

  it('rejects duplicate SKUs and sale prices that are not below the regular price', async () => {
    const fixture = await createPage();
    const page = fixture.componentInstance as unknown as {
      form: {
        controls: Record<string, { setValue: (value: unknown) => void; hasError: (error: string) => boolean }>;
        hasError: (error: string) => boolean;
      };
    };
    page.form.controls['sku'].setValue('nava-1001');
    page.form.controls['regularPrice'].setValue(1000);
    page.form.controls['salePrice'].setValue(1000);

    expect(page.form.controls['sku'].hasError('skuTaken')).toBe(true);
    expect(page.form.hasError('salePriceNotLower')).toBe(true);
  });

  it('rejects unsupported image file types with a localized message', async () => {
    const fixture = await createPage();
    const page = fixture.componentInstance as unknown as {
      imageError: () => string | null;
      onMainImageSelected: (file: File) => void;
    };
    page.onMainImageSelected(new File(['not an image'], 'document.pdf', { type: 'application/pdf' }));
    fixture.detectChanges();

    expect(page.imageError()).toContain('Images must');
    expect((fixture.nativeElement as HTMLElement).querySelector('[role="alert"]')?.textContent).toContain('JPG');
  });

  it('shows a success notification after valid mock submission', async () => {
    const fixture = await createPage();
    const productsService = TestBed.inject(ProductsService);
    const initialCount = productsService.products().length;
    const page = fixture.componentInstance as unknown as {
      form: { controls: Record<string, { setValue: (value: unknown) => void }> };
      successMessage: () => string;
      saveProduct: () => void;
    };
    page.form.controls['name'].setValue('چراغ رومیزی');
    page.form.controls['sku'].setValue('LAMP-2042');
    page.form.controls['categoryId'].setValue('home');
    page.form.controls['regularPrice'].setValue(245000);

    page.saveProduct();
    fixture.detectChanges();

    expect(page.successMessage()).toContain('Product saved');
    expect((fixture.nativeElement as HTMLElement).querySelector('.success-notice')).toBeTruthy();
    expect(productsService.products()).toHaveLength(initialCount + 1);
    expect(productsService.products()[0].sku).toBe('LAMP-2042');
  });

  it('reacts to category changes from CategoriesService', async () => {
    const fixture = await createPage();
    const categoriesService = TestBed.inject(CategoriesService);
    const page = fixture.componentInstance as unknown as {
      categories: () => { id: string; name: Record<string, string> }[];
    };

    const initialCount = categoriesService.categories().length;
    expect(page.categories()).toHaveLength(initialCount);

    const draft: CategoryDraft = { name: { en: 'Test Category', fa: 'دسته‌بندی تست', de: 'Testkategorie', ar: 'تصنيف تجريبي' } };
    const created = categoriesService.create(draft);
    fixture.detectChanges();

    expect(page.categories()).toHaveLength(initialCount + 1);
    expect(page.categories().find(c => c.id === created.id)?.name['en']).toBe('Test Category');

    categoriesService.update(created.id, { name: { en: 'Updated Category', fa: 'دسته‌بندی به‌روزرسانی', de: 'Aktualisiert', ar: 'تصنيف محدث' } });
    fixture.detectChanges();

    expect(page.categories().find(c => c.id === created.id)?.name['en']).toBe('Updated Category');

    categoriesService.delete(created.id);
    fixture.detectChanges();

    expect(page.categories()).toHaveLength(initialCount);
    expect(page.categories().find(c => c.id === created.id)).toBeUndefined();
  });
});

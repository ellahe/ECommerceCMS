import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ProductListPage } from './product-list-page';
import { ProductsService } from './products.service';
import { CategoriesService } from '../categories/categories.service';
import type { CategoryDraft } from './product.models';

const createPage = async () => {
  await TestBed.configureTestingModule({
    imports: [ProductListPage],
    providers: [provideRouter([])]
  }).compileComponents();
  const fixture = TestBed.createComponent(ProductListPage);
  fixture.detectChanges();
  return fixture;
};

describe('ProductListPage', () => {
  beforeEach(() => TestBed.resetTestingModule());

  it('populates category filter options from CategoriesService', async () => {
    const fixture = await createPage();
    const categoriesService = TestBed.inject(CategoriesService);
    const page = fixture.componentInstance as unknown as {
      categories: () => { id: string; name: Record<string, string> }[];
    };
    const compiled = fixture.nativeElement as HTMLElement;

    const categoryOptions = compiled.querySelectorAll('select option');
    const categoryNames = Array.from(categoryOptions).map(opt => opt.textContent?.trim());

    expect(page.categories()).toHaveLength(categoriesService.categories().length);
    categoriesService.categories().forEach(category => {
      expect(categoryNames).toContain(category.name.en);
    });
  });

  it('displays category names for each product row', async () => {
    const fixture = await createPage();
    const page = fixture.componentInstance as unknown as {
      categoryName: (id: string) => string;
    };
    const compiled = fixture.nativeElement as HTMLElement;

    const categoryCells = compiled.querySelectorAll('tbody td:nth-child(3)');
    expect(categoryCells.length).toBeGreaterThan(0);

    categoryCells.forEach(cell => {
      const text = cell.textContent?.trim();
      expect(text).not.toBe('');
    });

    const electronicsName = page.categoryName('electronics');
    expect(electronicsName).toBe('Mobile & accessories');
  });

  it('reacts to category name updates from CategoriesService without recreating the component', async () => {
    const fixture = await createPage();
    const categoriesService = TestBed.inject(CategoriesService);
    const page = fixture.componentInstance as unknown as {
      categories: () => { id: string; name: Record<string, string> }[];
      categoryName: (id: string) => string;
    };
    const compiled = fixture.nativeElement as HTMLElement;

    const created = categoriesService.create({
      name: { en: 'React Category', fa: 'دسته‌بندی ری‌اکت', de: 'React-Kategorie', ar: 'تصنيف React' }
    });
    fixture.detectChanges();

    const found = page.categories().find(c => c.id === created.id);
    expect(found).toBeDefined();
    expect(found?.name['en']).toBe('React Category');
    expect(found?.name['fa']).toBe('دسته‌بندی ری‌اکت');
    expect(found?.name['de']).toBe('React-Kategorie');

    const optionTexts = Array.from(compiled.querySelectorAll('select option')).map(opt => opt.textContent?.trim());
    expect(optionTexts).toContain('React Category');

    categoriesService.update(created.id, {
      name: { en: 'Updated React Category', fa: 'دسته‌بندی ری‌اکت بروزرسانی', de: 'Aktualisiert', ar: 'تصنيف React المحدث' }
    });
    fixture.detectChanges();

    expect(page.categoryName(created.id)).toBe('Updated React Category');
    const updatedOptionTexts = Array.from(compiled.querySelectorAll('select option')).map(opt => opt.textContent?.trim());
    expect(updatedOptionTexts).toContain('Updated React Category');
    expect(updatedOptionTexts).not.toContain('React Category');

    categoriesService.delete(created.id);
    fixture.detectChanges();

    expect(page.categories().find(c => c.id === created.id)).toBeUndefined();
    expect(page.categoryName(created.id)).toBe('—');
    const finalOptionTexts = Array.from(compiled.querySelectorAll('select option')).map(opt => opt.textContent?.trim());
    expect(finalOptionTexts).not.toContain('Updated React Category');
  });

  it('uses CategoriesService as single source of truth shared with other pages', async () => {
    const fixture = await createPage();
    const categoriesService = TestBed.inject(CategoriesService);
    const page = fixture.componentInstance as unknown as {
      categories: () => { id: string; name: Record<string, string> }[];
    };

    expect(page.categories).toBe(categoriesService.categories);
  });
});

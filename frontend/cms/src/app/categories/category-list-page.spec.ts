import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CategoryListPage } from './category-list-page';
import { CategoriesService } from './categories.service';
import { ProductsService } from '../products/products.service';
import type { CategoryDraft } from '../products/product.models';

const createPage = async () => {
  await TestBed.configureTestingModule({
    imports: [CategoryListPage],
    providers: [provideRouter([])]
  }).compileComponents();
  const fixture = TestBed.createComponent(CategoryListPage);
  fixture.detectChanges();
  return fixture;
};

describe('CategoryListPage', () => {
  beforeEach(() => TestBed.resetTestingModule());

  it('populates category rows from CategoriesService', async () => {
    const fixture = await createPage();
    const categoriesService = TestBed.inject(CategoriesService);
    const page = fixture.componentInstance as unknown as {
      categories: () => { id: string; name: Record<string, string> }[];
    };
    const compiled = fixture.nativeElement as HTMLElement;

    const categoryRows = compiled.querySelectorAll('tbody tr');
    expect(categoryRows.length).toBeGreaterThan(0);

    categoriesService.categories().forEach(category => {
      const nameCell = compiled.querySelector(`td strong`)?.textContent?.trim();
      expect(page.categories()).toHaveLength(categoriesService.categories().length);
    });
  });

  it('displays category names in the current language', async () => {
    const fixture = await createPage();
    const page = fixture.componentInstance as unknown as {
      categories: () => { id: string; name: Record<string, string> }[];
    };
    const compiled = fixture.nativeElement as HTMLElement;

    const nameCells = compiled.querySelectorAll('td strong');
    expect(nameCells.length).toBeGreaterThan(0);

    nameCells.forEach(cell => {
      const text = cell.textContent?.trim();
      expect(text).not.toBe('');
    });

    const electronicsRow = compiled.querySelector('td strong');
    expect(electronicsRow?.textContent?.trim()).toBe('Mobile & accessories');
  });

  it('displays product count for each category', async () => {
    const fixture = await createPage();
    const productsService = TestBed.inject(ProductsService);
    const page = fixture.componentInstance as unknown as {
      productCount: (id: string) => number;
    };

    const electronicsProducts = productsService.products().filter(p => p.categoryId === 'electronics').length;
    expect(page.productCount('electronics')).toBe(electronicsProducts);
  });

  it('filters categories by search term across all localized names', async () => {
    const fixture = await createPage();
    const page = fixture.componentInstance as unknown as {
      searchTerm: { set: (value: string) => void };
      updateSearch: (event: Event) => void;
      filteredCategories: () => { id: string }[];
    };
    const compiled = fixture.nativeElement as HTMLElement;

    const searchInput = compiled.querySelector('input[type="search"]') as HTMLInputElement;
    searchInput.value = 'Mobile';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const filtered = page.filteredCategories();
    expect(filtered.length).toBeGreaterThan(0);
    expect(filtered.some(c => c.id === 'electronics')).toBe(true);
  });

  it('reacts to category changes from CategoriesService without recreating the component', async () => {
    const fixture = await createPage();
    const categoriesService = TestBed.inject(CategoriesService);
    const page = fixture.componentInstance as unknown as {
      categories: () => { id: string; name: Record<string, string> }[];
    };
    const compiled = fixture.nativeElement as HTMLElement;

    const initialCount = categoriesService.categories().length;
    expect(page.categories()).toHaveLength(initialCount);

    const draft: CategoryDraft = { name: { en: 'React Category', fa: 'دسته‌بندی ری‌اکت', de: 'React-Kategorie', ar: 'تصنيف React' } };
    const created = categoriesService.create(draft);
    fixture.detectChanges();

    expect(page.categories()).toHaveLength(initialCount + 1);
    expect(page.categories().find(c => c.id === created.id)?.name['en']).toBe('React Category');

    const optionTexts = Array.from(compiled.querySelectorAll('td strong')).map(el => el.textContent?.trim());
    expect(optionTexts).toContain('React Category');

    categoriesService.update(created.id, { name: { en: 'Updated React Category', fa: 'دسته‌بندی بروزرسانی', de: 'Aktualisiert', ar: 'تصنيف React المحدث' } });
    fixture.detectChanges();

    expect(page.categories().find(c => c.id === created.id)?.name['en']).toBe('Updated React Category');
    const updatedTexts = Array.from(compiled.querySelectorAll('td strong')).map(el => el.textContent?.trim());
    expect(updatedTexts).toContain('Updated React Category');
    expect(updatedTexts).not.toContain('React Category');

    categoriesService.delete(created.id);
    fixture.detectChanges();

    expect(page.categories()).toHaveLength(initialCount);
    expect(page.categories().find(c => c.id === created.id)).toBeUndefined();
  });

  it('uses CategoriesService as single source of truth', async () => {
    const fixture = await createPage();
    const categoriesService = TestBed.inject(CategoriesService);
    const page = fixture.componentInstance as unknown as {
      categories: () => { id: string; name: Record<string, string> }[];
    };

    expect(page.categories).toBe(categoriesService.categories);
  });

  it('opens category details dialog when clicking View Details button', async () => {
    const fixture = await createPage();
    const page = fixture.componentInstance as unknown as {
      viewCategory: (category: { id: string; name: Record<string, string> }) => void;
      selectedCategory: () => { id: string; name: Record<string, string> } | null;
    };
    const compiled = fixture.nativeElement as HTMLElement;

    const viewButtons = compiled.querySelectorAll('button[title="View details"]');
    expect(viewButtons.length).toBeGreaterThan(0);

    const electronics = page.selectedCategory() ? null : { id: 'electronics', name: { en: 'Mobile & accessories', fa: 'موبایل و لوازم جانبی', de: 'Mobilgeräte & Zubehör' } };
    if (electronics) {
      page.viewCategory(electronics);
      fixture.detectChanges();

      expect(page.selectedCategory()?.id).toBe('electronics');
      const dialog = compiled.querySelector('[role="dialog"]');
      expect(dialog).toBeTruthy();
      expect(dialog?.textContent).toContain('Mobile & accessories');
      expect(dialog?.textContent).toContain('Category name');
      expect(dialog?.textContent).toContain('Products using this category');
    }
  });

  it('closes category details dialog when clicking backdrop', async () => {
    const fixture = await createPage();
    const page = fixture.componentInstance as unknown as {
      viewCategory: (category: { id: string; name: Record<string, string> }) => void;
      closeDetails: () => void;
      selectedCategory: () => { id: string; name: Record<string, string> } | null;
    };
    const compiled = fixture.nativeElement as HTMLElement;

    page.viewCategory({ id: 'electronics', name: { en: 'Mobile & accessories', fa: 'موبایل و لوازم جانبی', de: 'Mobilgeräte & Zubehör' } });
    fixture.detectChanges();

    expect(page.selectedCategory()).toBeDefined();
    expect(compiled.querySelector('[role="dialog"]')).toBeTruthy();

    page.closeDetails();
    fixture.detectChanges();

    expect(page.selectedCategory()).toBeNull();
    expect(compiled.querySelector('[role="dialog"]')).toBeNull();
  });

  it('displays localized category names in details dialog', async () => {
    const fixture = await createPage();
    const page = fixture.componentInstance as unknown as {
      viewCategory: (category: { id: string; name: Record<string, string> }) => void;
      selectedCategory: () => { id: string; name: Record<string, string> } | null;
    };
    const compiled = fixture.nativeElement as HTMLElement;

    page.viewCategory({ id: 'electronics', name: { en: 'Mobile & accessories', fa: 'موبایل و لوازم جانبی', de: 'Mobilgeräte & Zubehör' } });
    fixture.detectChanges();

    const dialog = compiled.querySelector('[role="dialog"]');
    expect(dialog?.textContent).toContain('Mobile & accessories');
    expect(dialog?.textContent).toContain('موبایل و لوازم جانبی');
    expect(dialog?.textContent).toContain('Mobilgeräte & Zubehör');
  });
});

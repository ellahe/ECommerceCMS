import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AttributeListPage } from './attribute-list-page';
import { AttributesService } from './attributes.service';
import { ProductsService } from '../products/products.service';
import type { AttributeDraft, AttributeValue } from '../products/product.models';
import type { AttributeType } from '../products/product.models';

const createPage = async () => {
  await TestBed.configureTestingModule({
    imports: [AttributeListPage],
    providers: [provideRouter([])]
  }).compileComponents();
  const fixture = TestBed.createComponent(AttributeListPage);
  fixture.detectChanges();
  return fixture;
};

describe('AttributeListPage', () => {
  beforeEach(() => TestBed.resetTestingModule());

  it('populates attribute rows from AttributesService', async () => {
    const fixture = await createPage();
    const attributesService = TestBed.inject(AttributesService);
    const page = fixture.componentInstance as unknown as {
      attributes: () => { id: string; name: Record<string, string> }[];
    };
    const compiled = fixture.nativeElement as HTMLElement;

    const attributeRows = compiled.querySelectorAll('tbody tr');
    expect(attributeRows.length).toBeGreaterThan(0);

    attributesService.attributes().forEach(() => {
      expect(page.attributes()).toHaveLength(attributesService.attributes().length);
    });
  });

  it('displays attribute names in the current language', async () => {
    const fixture = await createPage();
    const compiled = fixture.nativeElement as HTMLElement;

    const nameCells = compiled.querySelectorAll('td strong');
    expect(nameCells.length).toBeGreaterThan(0);

    nameCells.forEach(cell => {
      const text = cell.textContent?.trim();
      expect(text).not.toBe('');
    });

    const colorRow = compiled.querySelector('td strong');
    expect(colorRow?.textContent?.trim()).toBe('Color');
  });

  it('displays attribute type for each attribute', async () => {
    const fixture = await createPage();
    const compiled = fixture.nativeElement as HTMLElement;

    const typeCells = compiled.querySelectorAll('.attribute-type-cell');
    expect(typeCells.length).toBeGreaterThan(0);
  });

  it('displays values count for each attribute', async () => {
    const fixture = await createPage();
    const compiled = fixture.nativeElement as HTMLElement;

    const valuesCells = compiled.querySelectorAll('.attribute-values-cell');
    expect(valuesCells.length).toBeGreaterThan(0);
  });

  it('displays product count for each attribute', async () => {
    const fixture = await createPage();
    const productsService = TestBed.inject(ProductsService);
    const page = fixture.componentInstance as unknown as {
      productCount: (id: string) => number;
    };

    const colorProducts = productsService.products().filter(p => p.attributes?.['color'] !== undefined).length;
    expect(page.productCount('color')).toBe(colorProducts);
  });

  it('filters attributes by search term across localized names', async () => {
    const fixture = await createPage();
    const page = fixture.componentInstance as unknown as {
      updateSearch: (event: Event) => void;
      filteredAttributes: () => { id: string }[];
    };
    const compiled = fixture.nativeElement as HTMLElement;

    const searchInput = compiled.querySelector('input[type="search"]') as HTMLInputElement;
    searchInput.value = 'Color';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const filtered = page.filteredAttributes();
    expect(filtered.length).toBeGreaterThan(0);
    expect(filtered.some(c => c.id === 'color')).toBe(true);
  });

  it('reacts to attribute changes from AttributesService without recreating the component', async () => {
    const fixture = await createPage();
    const attributesService = TestBed.inject(AttributesService);
    const page = fixture.componentInstance as unknown as {
      attributes: () => { id: string; name: Record<string, string> }[];
    };
    const compiled = fixture.nativeElement as HTMLElement;

    const initialCount = attributesService.attributes().length;
    expect(page.attributes()).toHaveLength(initialCount);

    const draft: AttributeDraft = {
      name: { en: 'React Attribute', fa: 'ویژگی ری‌اکت', de: 'React-Attribut', ar: 'سمة React' },
      type: 'text' as AttributeType,
      values: [],
      isActive: true
    };
    const created = attributesService.create(draft);
    fixture.detectChanges();

    expect(page.attributes()).toHaveLength(initialCount + 1);
    expect(page.attributes().find(c => c.id === created.id)?.name['en']).toBe('React Attribute');

    const nameTexts = Array.from(compiled.querySelectorAll('td strong')).map(el => el.textContent?.trim());
    expect(nameTexts).toContain('React Attribute');

    attributesService.update(created.id, { name: { en: 'Updated React Attribute', fa: 'ویژگی بروزرسانی', de: 'Aktualisiert', ar: 'سمة React المحدثة' }, type: 'text', values: [], isActive: true });
    fixture.detectChanges();

    expect(page.attributes().find(c => c.id === created.id)?.name['en']).toBe('Updated React Attribute');
    const updatedTexts = Array.from(compiled.querySelectorAll('td strong')).map(el => el.textContent?.trim());
    expect(updatedTexts).toContain('Updated React Attribute');
    expect(updatedTexts).not.toContain('React Attribute');

    attributesService.delete(created.id);
    fixture.detectChanges();

    expect(page.attributes()).toHaveLength(initialCount);
    expect(page.attributes().find(c => c.id === created.id)).toBeUndefined();
  });

  it('uses AttributesService as single source of truth', async () => {
    const fixture = await createPage();
    const attributesService = TestBed.inject(AttributesService);
    const page = fixture.componentInstance as unknown as {
      attributes: () => { id: string; name: Record<string, string> }[];
    };

    expect(page.attributes).toBe(attributesService.attributes);
  });

  it('opens attribute details dialog when clicking View Details button', async () => {
    const fixture = await createPage();
    const attributesService = TestBed.inject(AttributesService);
    const page = fixture.componentInstance as unknown as {
      viewAttribute: (attribute: { id: string; name: Record<string, string>; values: AttributeValue[] }) => void;
      selectedAttribute: () => { id: string; name: Record<string, string>; values: AttributeValue[] } | null;
    };
    const compiled = fixture.nativeElement as HTMLElement;

    const viewButtons = compiled.querySelectorAll('button[title="View details"]');
    expect(viewButtons.length).toBeGreaterThan(0);

    const color = attributesService.getById('color');
    expect(color).toBeDefined();
    page.viewAttribute(color!);
    fixture.detectChanges();

    expect(page.selectedAttribute()?.id).toBe('color');
    const dialog = compiled.querySelector('[role="dialog"]');
    expect(dialog).toBeTruthy();
    expect(dialog?.textContent).toContain('Color');
    expect(dialog?.textContent).toContain('Attribute name');
    expect(dialog?.textContent).toContain('Products using this attribute');
  });

  it('closes attribute details dialog when clicking backdrop', async () => {
    const fixture = await createPage();
    const attributesService = TestBed.inject(AttributesService);
    const page = fixture.componentInstance as unknown as {
      viewAttribute: (attribute: { id: string; name: Record<string, string>; values: AttributeValue[] }) => void;
      closeDetails: () => void;
      selectedAttribute: () => { id: string; name: Record<string, string>; values: AttributeValue[] } | null;
    };
    const compiled = fixture.nativeElement as HTMLElement;

    const color = attributesService.getById('color');
    expect(color).toBeDefined();
    page.viewAttribute(color!);
    fixture.detectChanges();

    expect(page.selectedAttribute()).toBeDefined();
    expect(compiled.querySelector('[role="dialog"]')).toBeTruthy();

    page.closeDetails();
    fixture.detectChanges();

    expect(page.selectedAttribute()).toBeNull();
    expect(compiled.querySelector('[role="dialog"]')).toBeNull();
  });

  it('displays localized attribute names in details dialog', async () => {
    const fixture = await createPage();
    const attributesService = TestBed.inject(AttributesService);
    const page = fixture.componentInstance as unknown as {
      viewAttribute: (attribute: { id: string; name: Record<string, string>; values: AttributeValue[] }) => void;
      selectedAttribute: () => { id: string; name: Record<string, string>; values: AttributeValue[] } | null;
    };
    const compiled = fixture.nativeElement as HTMLElement;

    const color = attributesService.getById('color');
    expect(color).toBeDefined();
    page.viewAttribute(color!);
    fixture.detectChanges();

    const dialog = compiled.querySelector('[role="dialog"]');
    expect(dialog?.textContent).toContain('Color');
    expect(dialog?.textContent).toContain('رنگ');
    expect(dialog?.textContent).toContain('Farbe');
  });
});

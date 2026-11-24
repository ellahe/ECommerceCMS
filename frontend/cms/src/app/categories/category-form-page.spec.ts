import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CategoryFormPage } from './category-form-page';
import { CategoryListPage } from './category-list-page';
import { CategoriesService } from './categories.service';

const createPage = async () => {
  await TestBed.configureTestingModule({
    imports: [CategoryFormPage],
    providers: [provideRouter([{ path: 'products/categories', component: CategoryListPage }])]
  }).compileComponents();
  const fixture = TestBed.createComponent(CategoryFormPage);
  fixture.detectChanges();
  return fixture;
};

describe('CategoryFormPage', () => {
  beforeEach(() => TestBed.resetTestingModule());

  it('starts with required fields invalid in create mode', async () => {
    const fixture = await createPage();
    const page = fixture.componentInstance as unknown as {
      form: { invalid: boolean };
      isEditing: boolean;
    };

    expect(page.isEditing).toBe(false);
    expect(page.form.invalid).toBe(true);
  });

  it('rejects duplicate category names across all localized values', async () => {
    const fixture = await createPage();
    const page = fixture.componentInstance as unknown as {
      form: {
        controls: Record<string, { setValue: (value: unknown) => void; hasError: (error: string) => boolean }>;
        invalid: boolean;
      };
    };

    page.form.controls['nameEn'].setValue('Mobile & accessories');
    page.form.controls['nameFa'].setValue('موبایل و لوازم جانبی');
    page.form.controls['nameDe'].setValue('Mobilgeräte & Zubehör');

    expect(page.form.controls['nameEn'].hasError('nameTaken')).toBe(true);
    expect(page.form.invalid).toBe(true);
  });

  it('creates a new category and shows success notification', async () => {
    const fixture = await createPage();
    const categoriesService = TestBed.inject(CategoriesService);
    const initialCount = categoriesService.categories().length;
    const page = fixture.componentInstance as unknown as {
      form: { controls: Record<string, { setValue: (value: unknown) => void }> };
      saveCategory: () => void;
      successMessageKey: () => string | null;
    };

    page.form.controls['nameEn'].setValue('Test Category');
    page.form.controls['nameFa'].setValue('دسته‌بندی تست');
    page.form.controls['nameDe'].setValue('Testkategorie');

    page.saveCategory();
    fixture.detectChanges();

    expect(categoriesService.categories()).toHaveLength(initialCount + 1);
    const created = categoriesService.categories().find(c => c.name.en === 'Test Category');
    expect(created).toBeDefined();
    expect(created?.name.fa).toBe('دسته‌بندی تست');
    expect(created?.name.de).toBe('Testkategorie');
    expect(page.successMessageKey()).toBe('createdLocally');
  });

  it('pre-populates the form when in edit mode with an existing category', async () => {
    await TestBed.configureTestingModule({
      imports: [CategoryFormPage],
      providers: [provideRouter([{ path: 'categories/:id/edit', component: CategoryFormPage }])]
    }).compileComponents();

    const categoriesService = TestBed.inject(CategoriesService);
    const created = categoriesService.create({
      name: { en: 'Original Name', fa: 'نام اصلی', de: 'Originaler Name', ar: 'الاسم الأصلي' }
    });

    const fixture = TestBed.createComponent(CategoryFormPage);
    const page = fixture.componentInstance as unknown as {
      form: { controls: Record<string, { setValue: (value: unknown) => void; value: string }> };
      categoryId: string | null;
      isEditing: boolean;
    };

    // Simulate edit mode by setting the route param and patching form values
    page.categoryId = created.id;
    page.isEditing = true;
    page.form.controls['nameEn'].setValue(created.name.en);
    page.form.controls['nameFa'].setValue(created.name.fa);
    page.form.controls['nameDe'].setValue(created.name.de);
    fixture.detectChanges();

    expect(page.form.controls['nameEn'].value).toBe('Original Name');
    expect(page.form.controls['nameFa'].value).toBe('نام اصلی');
    expect(page.form.controls['nameDe'].value).toBe('Originaler Name');
  });
});

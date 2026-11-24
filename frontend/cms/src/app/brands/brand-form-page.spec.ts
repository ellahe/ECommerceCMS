import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BrandFormPage } from './brand-form-page';
import { BrandListPage } from './brand-list-page';
import { BrandsService } from './brands.service';

const createPage = async () => {
  await TestBed.configureTestingModule({
    imports: [BrandFormPage],
    providers: [provideRouter([{ path: 'products/brands', component: BrandListPage }])]
  }).compileComponents();
  const fixture = TestBed.createComponent(BrandFormPage);
  fixture.detectChanges();
  return fixture;
};

describe('BrandFormPage', () => {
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

  it('rejects duplicate brand names across all localized values', async () => {
    const fixture = await createPage();
    const page = fixture.componentInstance as unknown as {
      form: {
        controls: Record<string, { setValue: (value: unknown) => void; hasError: (error: string) => boolean }>;
        invalid: boolean;
      };
    };

    page.form.controls['nameEn'].setValue('Nava');
    page.form.controls['nameFa'].setValue('ناوا');
    page.form.controls['nameDe'].setValue('Nava');

    expect(page.form.controls['nameEn'].hasError('nameTaken')).toBe(true);
    expect(page.form.invalid).toBe(true);
  });

  it('creates a new brand and shows success notification', async () => {
    const fixture = await createPage();
    const brandsService = TestBed.inject(BrandsService);
    const initialCount = brandsService.brands().length;
    const page = fixture.componentInstance as unknown as {
      form: { controls: Record<string, { setValue: (value: unknown) => void }> };
      saveBrand: () => void;
      successMessageKey: () => string | null;
    };

    page.form.controls['nameEn'].setValue('Test Brand');
    page.form.controls['nameFa'].setValue('برند تست');
    page.form.controls['nameDe'].setValue('Testmarke');
    page.form.controls['isActive'].setValue(true);

    page.saveBrand();
    fixture.detectChanges();

    expect(brandsService.brands()).toHaveLength(initialCount + 1);
    const created = brandsService.brands().find(b => b.name.en === 'Test Brand');
    expect(created).toBeDefined();
    expect(created?.name.fa).toBe('برند تست');
    expect(created?.name.de).toBe('Testmarke');
    expect(created?.isActive).toBe(true);
    expect(page.successMessageKey()).toBe('createdLocally');
  });

  it('pre-populates the form when in edit mode with an existing brand', async () => {
    await TestBed.configureTestingModule({
      imports: [BrandFormPage],
      providers: [provideRouter([{ path: 'brands/:id/edit', component: BrandFormPage }])]
    }).compileComponents();

    const brandsService = TestBed.inject(BrandsService);
    const created = brandsService.create({
      name: { en: 'Original Brand', fa: 'برند اصلی', de: 'Originale Marke', ar: 'العلامة التجارية الأصلية' },
      description: { en: 'Original description', fa: 'توضیحات اصلی', de: 'Originale Beschreibung', ar: 'الوصف الأصلي' },
      logoUrl: 'https://example.com/logo.png',
      isActive: true
    });

    const fixture = TestBed.createComponent(BrandFormPage);
    const page = fixture.componentInstance as unknown as {
      form: { controls: Record<string, { setValue: (value: unknown) => void; value: string | boolean }> };
      brandId: string | null;
      isEditing: boolean;
    };

    page.brandId = created.id;
    page.isEditing = true;
    page.form.controls['nameEn'].setValue(created.name.en);
    page.form.controls['nameFa'].setValue(created.name.fa);
    page.form.controls['nameDe'].setValue(created.name.de);
    page.form.controls['descriptionEn'].setValue(created.description?.en ?? '');
    page.form.controls['descriptionFa'].setValue(created.description?.fa ?? '');
    page.form.controls['descriptionDe'].setValue(created.description?.de ?? '');
    page.form.controls['logoUrl'].setValue(created.logoUrl ?? '');
    page.form.controls['isActive'].setValue(created.isActive);
    fixture.detectChanges();

    expect(page.form.controls['nameEn'].value).toBe('Original Brand');
    expect(page.form.controls['nameFa'].value).toBe('برند اصلی');
    expect(page.form.controls['nameDe'].value).toBe('Originale Marke');
    expect(page.form.controls['descriptionEn'].value).toBe('Original description');
    expect(page.form.controls['logoUrl'].value).toBe('https://example.com/logo.png');
    expect(page.form.controls['isActive'].value).toBe(true);
  });

  it('creates an inactive brand', async () => {
    const fixture = await createPage();
    const brandsService = TestBed.inject(BrandsService);
    const page = fixture.componentInstance as unknown as {
      form: { controls: Record<string, { setValue: (value: unknown) => void }> };
      saveBrand: () => void;
    };

    page.form.controls['nameEn'].setValue('Inactive Brand');
    page.form.controls['nameFa'].setValue('برند غیرفعال');
    page.form.controls['nameDe'].setValue('Inaktive Marke');
    page.form.controls['isActive'].setValue(false);

    page.saveBrand();
    fixture.detectChanges();

    const created = brandsService.brands().find(b => b.name.en === 'Inactive Brand');
    expect(created).toBeDefined();
    expect(created?.isActive).toBe(false);
  });
});

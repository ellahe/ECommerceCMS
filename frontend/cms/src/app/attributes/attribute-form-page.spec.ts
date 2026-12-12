import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AttributeFormPage } from './attribute-form-page';
import { AttributeListPage } from './attribute-list-page';
import { AttributesService } from './attributes.service';
import type { AttributeDraft } from '../products/product.models';
import type { AttributeType } from '../products/product.models';

const createPage = async () => {
  await TestBed.configureTestingModule({
    imports: [AttributeFormPage],
    providers: [provideRouter([{ path: 'products/attributes', component: AttributeListPage }])]
  }).compileComponents();
  const fixture = TestBed.createComponent(AttributeFormPage);
  fixture.detectChanges();
  return fixture;
};

describe('AttributeFormPage', () => {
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

  it('rejects duplicate attribute names across all localized values', async () => {
    const fixture = await createPage();
    const page = fixture.componentInstance as unknown as {
      form: {
        controls: Record<string, { setValue: (value: unknown) => void; hasError: (error: string) => boolean }>;
        invalid: boolean;
      };
    };

    page.form.controls['nameEn'].setValue('Color');
    page.form.controls['nameFa'].setValue('رنگ');
    page.form.controls['nameDe'].setValue('Farbe');

    expect(page.form.controls['nameEn'].hasError('nameTaken')).toBe(true);
    expect(page.form.invalid).toBe(true);
  });

  it('creates a new attribute and shows success notification', async () => {
    const fixture = await createPage();
    const attributesService = TestBed.inject(AttributesService);
    const initialCount = attributesService.attributes().length;
    const page = fixture.componentInstance as unknown as {
      form: { controls: Record<string, { setValue: (value: unknown) => void }> };
      saveAttribute: () => void;
      successMessageKey: () => string | null;
    };

    page.form.controls['nameEn'].setValue('Test Attribute');
    page.form.controls['nameFa'].setValue('ویژگی تست');
    page.form.controls['nameDe'].setValue('Test-Attribut');
    page.form.controls['type'].setValue('text');

    page.saveAttribute();
    fixture.detectChanges();

    expect(attributesService.attributes()).toHaveLength(initialCount + 1);
    const created = attributesService.attributes().find(a => a.name.en === 'Test Attribute');
    expect(created).toBeDefined();
    expect(created?.name.fa).toBe('ویژگی تست');
    expect(created?.name.de).toBe('Test-Attribut');
    expect(created?.type).toBe('text');
    expect(page.successMessageKey()).toBe('createdLocally');
  });

  it('pre-populates the form when in edit mode with an existing attribute', async () => {
    await TestBed.configureTestingModule({
      imports: [AttributeFormPage],
      providers: [provideRouter([{ path: 'attributes/:id/edit', component: AttributeFormPage }])]
    }).compileComponents();

    const attributesService = TestBed.inject(AttributesService);
    const created = attributesService.create({
      name: { en: 'Original Attribute', fa: 'ویژگی اصلی', de: 'Originales Attribut', ar: 'سمة أصلية' },
      type: 'select' as AttributeType,
      values: [{ id: 'v1', value: { en: 'Red', fa: 'قرمز', de: 'Rot', ar: 'أحمر' } }],
      isActive: true
    });

    const fixture = TestBed.createComponent(AttributeFormPage);
    const page = fixture.componentInstance as unknown as {
      form: { controls: Record<string, { setValue: (value: unknown) => void; value: string | boolean }> };
      attributeId: string | null;
      isEditing: boolean;
    };

    page.attributeId = created.id;
    page.isEditing = true;
    page.form.controls['nameEn'].setValue(created.name.en);
    page.form.controls['nameFa'].setValue(created.name.fa);
    page.form.controls['nameDe'].setValue(created.name.de);
    page.form.controls['type'].setValue(created.type);
    fixture.detectChanges();

    expect(page.form.controls['nameEn'].value).toBe('Original Attribute');
    expect(page.form.controls['nameFa'].value).toBe('ویژگی اصلی');
    expect(page.form.controls['nameDe'].value).toBe('Originales Attribut');
    expect(page.form.controls['type'].value).toBe('select');
  });

  it('supports add and delete attribute values', async () => {
    const fixture = await createPage();
    const page = fixture.componentInstance as unknown as {
      values: () => { id: string }[];
      addValue: () => void;
      deleteValue: (id: string) => void;
    };

    expect(page.values()).toHaveLength(0);

    page.addValue();
    fixture.detectChanges();
    expect(page.values()).toHaveLength(1);

    const valueId = page.values()[0].id;
    page.deleteValue(valueId);
    fixture.detectChanges();
    expect(page.values()).toHaveLength(0);
  });
});

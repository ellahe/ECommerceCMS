import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators, type ValidatorFn } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LucideCheck, LucideChevronDown, LucidePlus, LucideTrash2, LucidePencil } from '@lucide/angular';
import { AdminLanguageService } from '../admin-language.service';
import type { AdminLanguage } from '../navigation/admin-menu.config';
import { ATTRIBUTES_COPY, type AttributesCopyKey } from './attributes.copy';
import { AttributesService } from './attributes.service';
import { NotificationService } from '../access-control/services/notification.service';
import type { Attribute, AttributeDraft, AttributeType, AttributeValue } from '../products/product.models';

interface AttributeFormControls {
  nameEn: FormControl<string>;
  nameFa: FormControl<string>;
  nameDe: FormControl<string>;
  type: FormControl<AttributeType>;
}

const uniqueNameValidator = (nameExists: (name: string, exceptId?: string) => boolean, exceptId?: string): ValidatorFn => control => {
  const value = String(control.value ?? '').trim();
  return value && nameExists(value, exceptId) ? { nameTaken: true } : null;
};

@Component({
  selector: 'app-attribute-form-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LucideCheck, LucideChevronDown, LucidePlus, LucideTrash2, LucidePencil],
  templateUrl: './attribute-form-page.html',
  styleUrl: './attribute-form-page.css'
})
export class AttributeFormPage {
  private readonly formBuilder = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly attributesService = inject(AttributesService);
  private readonly notifications = inject(NotificationService);
  protected readonly i18n = inject(AdminLanguageService);

  protected readonly attributeId = this.route.snapshot.paramMap.get('id');
  protected readonly isEditing = this.attributeId !== null;
  protected readonly attribute = this.attributeId ? this.attributesService.getById(this.attributeId) : undefined;

  protected readonly successMessageKey = signal<AttributesCopyKey | null>(null);
  protected readonly submitted = signal(false);
  protected readonly editingValueId = signal<string | null>(null);

  protected readonly values = signal<AttributeValue[]>(this.attribute ? [...this.attribute.values] : []);

  protected readonly successMessage = computed(() => {
    const key = this.successMessageKey();
    return key ? this.text(key) : '';
  });

  protected readonly form: FormGroup<AttributeFormControls> = this.formBuilder.group<AttributeFormControls>({
    nameEn: this.formBuilder.nonNullable.control('', [Validators.required, Validators.minLength(2), Validators.maxLength(120), uniqueNameValidator((name, exceptId) => this.attributesService.nameExists(name, exceptId), this.attributeId ?? undefined)]),
    nameFa: this.formBuilder.nonNullable.control('', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]),
    nameDe: this.formBuilder.nonNullable.control('', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]),
    type: this.formBuilder.nonNullable.control<AttributeType>('text', Validators.required)
  });

  constructor() {
    if (this.attributeId && !this.attribute) {
      void this.router.navigateByUrl('/products/attributes');
    }
    if (this.attribute) {
      this.form.patchValue({
        nameEn: this.attribute.name.en,
        nameFa: this.attribute.name.fa,
        nameDe: this.attribute.name.de,
        type: this.attribute.type
      });
      this.values.set([...this.attribute.values]);
    }
  }

  protected text(key: AttributesCopyKey): string {
    return ATTRIBUTES_COPY[this.i18n.language()][key];
  }

  protected hasError(controlName: keyof AttributeFormControls, errorCode: string): boolean {
    const control = this.form.controls[controlName];
    return control.hasError(errorCode) && (control.touched || this.submitted());
  }

  protected showValueFields(): boolean {
    return this.form.controls.type.value === 'select' || this.form.controls.type.value === 'multi-select';
  }

  protected addValue(): void {
    const newValue: AttributeValue = { id: crypto.randomUUID(), value: { en: '', fa: '', de: '', ar: '' } };
    this.values.update(current => [...current, newValue]);
  }

  protected startEditValue(valueId: string): void {
    this.editingValueId.set(valueId);
  }

  protected cancelEditValue(): void {
    this.editingValueId.set(null);
  }

  protected deleteValue(valueId: string): void {
    this.values.update(current => current.filter(v => v.id !== valueId));
    if (this.editingValueId() === valueId) {
      this.editingValueId.set(null);
    }
  }

  protected updateValueLanguage(valueId: string, lang: AdminLanguage, textValue: string): void {
    this.values.update(current => current.map(v => v.id === valueId ? { ...v, value: { ...v.value, [lang]: textValue } } : v));
  }

  protected valueNameTaken(valueId: string): boolean {
    const current = this.values().find(v => v.id === valueId);
    if (!current) return false;
    const normalized = current.value[this.i18n.language()].trim().toLocaleLowerCase();
    return this.values().some(v => v.id !== valueId && Object.values(v.value).some(v2 => v2.trim().toLocaleLowerCase() === normalized));
  }

  protected saveAttribute(): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();
    this.successMessageKey.set(null);
    if (this.form.invalid) {
      return;
    }

    const values = this.form.getRawValue();
    const draft: AttributeDraft = {
      name: {
        en: values.nameEn.trim(),
        fa: values.nameFa.trim(),
        de: values.nameDe.trim(),
        ar: values.nameEn.trim()
      },
      type: values.type,
      values: this.values().map(v => ({
        id: v.id,
        value: {
          en: v.value.en.trim(),
          fa: v.value.fa.trim(),
          de: v.value.de.trim(),
          ar: v.value.ar.trim()
        }
      })),
      isActive: true
    };

    const saved = this.attributeId
      ? this.attributesService.update(this.attributeId, draft)
      : this.attributesService.create(draft);

    if (saved) {
      this.notifications.success(this.text(this.isEditing ? 'updatedLocally' : 'createdLocally'));
      this.successMessageKey.set(this.isEditing ? 'updatedLocally' : 'createdLocally');
      void this.router.navigateByUrl('/products/attributes');
    }
  }
}

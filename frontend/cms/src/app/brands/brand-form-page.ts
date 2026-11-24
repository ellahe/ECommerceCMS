import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators, type ValidatorFn } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LucideCheck, LucideChevronDown } from '@lucide/angular';
import { AdminLanguageService } from '../admin-language.service';
import { BRANDS_COPY, type BrandsCopyKey } from './brands.copy';
import { BrandsService } from './brands.service';
import { NotificationService } from '../access-control/services/notification.service';

interface BrandFormControls {
  nameEn: FormControl<string>;
  nameFa: FormControl<string>;
  nameDe: FormControl<string>;
  descriptionEn: FormControl<string>;
  descriptionFa: FormControl<string>;
  descriptionDe: FormControl<string>;
  logoUrl: FormControl<string>;
  isActive: FormControl<boolean>;
}

const uniqueNameValidator = (nameExists: (name: string, exceptId?: string) => boolean, exceptId?: string): ValidatorFn => control => {
  const value = String(control.value ?? '').trim();
  return value && nameExists(value, exceptId) ? { nameTaken: true } : null;
};

@Component({
  selector: 'app-brand-form-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LucideCheck, LucideChevronDown],
  templateUrl: './brand-form-page.html',
  styleUrl: './brand-form-page.css'
})
export class BrandFormPage {
  private readonly formBuilder = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly brandsService = inject(BrandsService);
  private readonly notifications = inject(NotificationService);
  protected readonly i18n = inject(AdminLanguageService);

  protected readonly brandId = this.route.snapshot.paramMap.get('id');
  protected readonly isEditing = this.brandId !== null;
  protected readonly brand = this.brandId ? this.brandsService.getById(this.brandId) : undefined;

  protected readonly successMessageKey = signal<BrandsCopyKey | null>(null);
  protected readonly submitted = signal(false);

  protected readonly successMessage = computed(() => {
    const key = this.successMessageKey();
    return key ? this.text(key) : '';
  });

  protected readonly form: FormGroup<BrandFormControls> = this.formBuilder.group<BrandFormControls>({
    nameEn: this.formBuilder.nonNullable.control('', [Validators.required, Validators.minLength(2), Validators.maxLength(120), uniqueNameValidator((name, exceptId) => this.brandsService.nameExists(name, exceptId), this.brandId ?? undefined)]),
    nameFa: this.formBuilder.nonNullable.control('', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]),
    nameDe: this.formBuilder.nonNullable.control('', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]),
    descriptionEn: this.formBuilder.nonNullable.control('', Validators.maxLength(500)),
    descriptionFa: this.formBuilder.nonNullable.control('', Validators.maxLength(500)),
    descriptionDe: this.formBuilder.nonNullable.control('', Validators.maxLength(500)),
    logoUrl: this.formBuilder.nonNullable.control(''),
    isActive: this.formBuilder.nonNullable.control(true)
  });

  constructor() {
    if (this.brandId && !this.brand) {
      void this.router.navigateByUrl('/products/brands');
    }
    if (this.brand) {
      this.form.patchValue({
        nameEn: this.brand.name.en,
        nameFa: this.brand.name.fa,
        nameDe: this.brand.name.de,
        descriptionEn: this.brand.description?.en ?? '',
        descriptionFa: this.brand.description?.fa ?? '',
        descriptionDe: this.brand.description?.de ?? '',
        logoUrl: this.brand.logoUrl ?? '',
        isActive: this.brand.isActive
      });
    }
  }

  protected text(key: BrandsCopyKey): string {
    return BRANDS_COPY[this.i18n.language()][key];
  }

  protected hasError(controlName: keyof BrandFormControls, errorCode: string): boolean {
    const control = this.form.controls[controlName];
    return control.hasError(errorCode) && (control.touched || this.submitted());
  }

  protected saveBrand(): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();
    this.successMessageKey.set(null);
    if (this.form.invalid) {
      return;
    }

    const values = this.form.getRawValue();
    const draft = {
      name: {
        en: values.nameEn.trim(),
        fa: values.nameFa.trim(),
        de: values.nameDe.trim(),
        ar: values.nameEn.trim()
      },
      description: {
        en: values.descriptionEn.trim(),
        fa: values.descriptionFa.trim(),
        de: values.descriptionDe.trim(),
        ar: values.descriptionEn.trim()
      },
      logoUrl: values.logoUrl.trim() || undefined,
      isActive: values.isActive
    };

    const saved = this.brandId
      ? this.brandsService.update(this.brandId, draft)
      : this.brandsService.create(draft);

    if (saved) {
      this.notifications.success(this.text(this.isEditing ? 'updatedLocally' : 'createdLocally'));
      this.successMessageKey.set(this.isEditing ? 'updatedLocally' : 'createdLocally');
      void this.router.navigateByUrl('/products/brands');
    }
  }
}

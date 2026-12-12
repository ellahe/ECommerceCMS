import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators, type ValidatorFn } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  LucideCheck,
  LucideChevronDown
} from '@lucide/angular';
import { AdminLanguageService } from '../admin-language.service';
import { CATEGORIES_COPY, type CategoriesCopyKey } from './categories.copy';
import { CategoriesService } from './categories.service';
import { NotificationService } from '../access-control/services/notification.service';

interface CategoryFormControls {
  nameEn: FormControl<string>;
  nameFa: FormControl<string>;
  nameDe: FormControl<string>;
}

const uniqueNameValidator = (nameExists: (name: string, exceptId?: string) => boolean, exceptId?: string): ValidatorFn => control => {
  const value = String(control.value ?? '').trim();
  return value && nameExists(value, exceptId) ? { nameTaken: true } : null;
};

@Component({
  selector: 'app-category-form-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LucideCheck, LucideChevronDown],
  templateUrl: './category-form-page.html',
  styleUrl: './category-form-page.css'
})
export class CategoryFormPage {
  private readonly formBuilder = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly categoriesService = inject(CategoriesService);
  private readonly notifications = inject(NotificationService);
  protected readonly i18n = inject(AdminLanguageService);

  protected readonly categoryId = this.route.snapshot.paramMap.get('id');
  protected readonly isEditing = this.categoryId !== null;
  protected readonly category = this.categoryId ? this.categoriesService.getById(this.categoryId) : undefined;

  protected readonly successMessageKey = signal<CategoriesCopyKey | null>(null);
  protected readonly submitted = signal(false);

  protected readonly successMessage = computed(() => {
    const key = this.successMessageKey();
    return key ? this.text(key) : '';
  });

  protected readonly form: FormGroup<CategoryFormControls> = this.formBuilder.group<CategoryFormControls>({
    nameEn: this.formBuilder.nonNullable.control('', [Validators.required, Validators.minLength(2), Validators.maxLength(120), uniqueNameValidator((name, exceptId) => this.categoriesService.nameExists(name, exceptId), this.categoryId ?? undefined)]),
    nameFa: this.formBuilder.nonNullable.control('', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]),
    nameDe: this.formBuilder.nonNullable.control('', [Validators.required, Validators.minLength(2), Validators.maxLength(120)])
  });

  constructor() {
    if (this.categoryId && !this.category) {
      void this.router.navigateByUrl('/products/categories');
    }
    if (this.category) {
      this.form.patchValue({
        nameEn: this.category.name.en,
        nameFa: this.category.name.fa,
        nameDe: this.category.name.de
      });
    }
  }

  protected text(key: CategoriesCopyKey): string {
    return CATEGORIES_COPY[this.i18n.language()][key];
  }

  protected hasError(controlName: keyof CategoryFormControls, errorCode: string): boolean {
    const control = this.form.controls[controlName];
    return control.hasError(errorCode) && (control.touched || this.submitted());
  }

  protected saveCategory(): void {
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
      }
    };

    const saved = this.categoryId
      ? this.categoriesService.update(this.categoryId, draft)
      : this.categoriesService.create(draft);

    if (saved) {
      this.notifications.success(this.text(this.isEditing ? 'updatedLocally' : 'createdLocally'));
      this.successMessageKey.set(this.isEditing ? 'updatedLocally' : 'createdLocally');
      void this.router.navigateByUrl('/products/categories');
    }
  }
}

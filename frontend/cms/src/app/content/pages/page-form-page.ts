import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators, type ValidatorFn } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LucideCheck, LucideChevronDown } from '@lucide/angular';
import { AdminLanguageService } from '../../admin-language.service';
import { NotificationService } from '../../access-control/services/notification.service';
import { PermissionService } from '../../access-control/services/permission.service';
import type { PageStatus } from './page.models';
import { PAGES_COPY, type PagesCopyKey } from './pages.copy';
import { PagesService } from './pages.service';

interface PageFormControls {
  title: FormControl<string>;
  slug: FormControl<string>;
  content: FormControl<string>;
  excerpt: FormControl<string>;
  status: FormControl<PageStatus>;
  seoTitle: FormControl<string>;
  seoDescription: FormControl<string>;
}

const uniqueSlugValidator = (slugExists: (slug: string, exceptId?: string) => boolean, exceptId?: string): ValidatorFn => control => {
  const value = String(control.value ?? '').trim();
  return value && slugExists(value, exceptId) ? { slugTaken: true } : null;
};

const slugFormatValidator: ValidatorFn = control => {
  const value = String(control.value ?? '').trim();
  if (!value) {
    return null;
  }
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) ? null : { pattern: true };
};

@Component({
  selector: 'app-page-form-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LucideCheck, LucideChevronDown],
  templateUrl: './page-form-page.html',
  styleUrl: './page-form-page.css'
})
export class PageFormPage {
  private readonly formBuilder = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly pagesService = inject(PagesService);
  private readonly notifications = inject(NotificationService);
  private readonly permissions = inject(PermissionService);
  protected readonly i18n = inject(AdminLanguageService);

  protected readonly pageId = this.route.snapshot.paramMap.get('id');
  protected readonly isEditing = this.pageId !== null;
  protected readonly page = this.pageId ? this.pagesService.getById(this.pageId) : undefined;
  protected readonly canPublish = computed(() => this.permissions.hasPermission('Content.Publish'));

  protected readonly successMessageKey = signal<PagesCopyKey | null>(null);
  protected readonly submitted = signal(false);

  protected readonly successMessage = computed(() => {
    const key = this.successMessageKey();
    return key ? this.text(key) : '';
  });

  protected readonly form: FormGroup<PageFormControls> = this.formBuilder.group<PageFormControls>({
    title: this.formBuilder.nonNullable.control('', [Validators.required, Validators.minLength(3), Validators.maxLength(120)]),
    slug: this.formBuilder.nonNullable.control('', [
      Validators.required,
      Validators.maxLength(80),
      slugFormatValidator,
      uniqueSlugValidator((slug, exceptId) => this.pagesService.slugExists(slug, exceptId), this.pageId ?? undefined)
    ]),
    content: this.formBuilder.nonNullable.control('', [Validators.required, Validators.maxLength(5000)]),
    excerpt: this.formBuilder.nonNullable.control('', Validators.maxLength(320)),
    status: this.formBuilder.nonNullable.control<PageStatus>('draft'),
    seoTitle: this.formBuilder.nonNullable.control('', Validators.maxLength(70)),
    seoDescription: this.formBuilder.nonNullable.control('', Validators.maxLength(160))
  });

  constructor() {
    if (this.pageId && !this.page) {
      void this.router.navigateByUrl('/content/pages');
    }
    if (this.page) {
      this.form.patchValue({
        title: this.page.title,
        slug: this.page.slug,
        content: this.page.content,
        excerpt: this.page.excerpt,
        status: this.page.status,
        seoTitle: this.page.seoTitle,
        seoDescription: this.page.seoDescription
      });
    }
    if (!this.canPublish()) {
      this.form.controls.status.disable();
    }
  }

  protected text(key: PagesCopyKey): string {
    return PAGES_COPY[this.i18n.language()][key];
  }

  protected hasError(controlName: keyof PageFormControls, errorCode: string): boolean {
    const control = this.form.controls[controlName];
    return control.hasError(errorCode) && (control.touched || this.submitted());
  }

  protected savePage(): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();
    this.successMessageKey.set(null);
    if (this.form.invalid) {
      return;
    }

    const values = this.form.getRawValue();
    const draft = {
      title: values.title.trim(),
      slug: values.slug.trim(),
      content: values.content.trim(),
      excerpt: values.excerpt.trim(),
      status: this.canPublish() ? values.status : 'draft' as PageStatus,
      seoTitle: values.seoTitle.trim(),
      seoDescription: values.seoDescription.trim()
    };

    const saved = this.pageId
      ? this.pagesService.update(this.pageId, draft)
      : this.pagesService.create(draft);

    if (saved) {
      this.notifications.success(this.text(this.isEditing ? 'updatedLocally' : 'createdLocally'));
      this.successMessageKey.set(this.isEditing ? 'updatedLocally' : 'createdLocally');
      void this.router.navigateByUrl('/content/pages');
    }
  }
}

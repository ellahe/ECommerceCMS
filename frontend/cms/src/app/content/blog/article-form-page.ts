import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators, type ValidatorFn } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LucideCheck, LucideChevronDown } from '@lucide/angular';
import { AdminLanguageService } from '../../admin-language.service';
import { NotificationService } from '../../access-control/services/notification.service';
import { PermissionService } from '../../access-control/services/permission.service';
import { ARTICLE_CATEGORIES, type ArticleCategory, type ArticleStatus } from './article.models';
import { BLOG_COPY, type BlogCopyKey } from './articles.copy';
import { ArticlesService } from './articles.service';

interface ArticleFormControls {
  title: FormControl<string>;
  slug: FormControl<string>;
  excerpt: FormControl<string>;
  content: FormControl<string>;
  featuredImageUrl: FormControl<string>;
  category: FormControl<string>;
  author: FormControl<string>;
  tags: FormControl<string>;
  seoTitle: FormControl<string>;
  seoDescription: FormControl<string>;
  status: FormControl<ArticleStatus>;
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

const imageUrlValidator: ValidatorFn = control => {
  const value = String(control.value ?? '').trim();
  if (!value) {
    return null;
  }
  return /^https?:\/\/\S+$/i.test(value) ? null : { imageUrl: true };
};

@Component({
  selector: 'app-article-form-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LucideCheck, LucideChevronDown],
  templateUrl: './article-form-page.html',
  styleUrl: './article-form-page.css'
})
export class ArticleFormPage {
  private readonly formBuilder = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly articlesService = inject(ArticlesService);
  private readonly notifications = inject(NotificationService);
  private readonly permissions = inject(PermissionService);
  protected readonly i18n = inject(AdminLanguageService);

  protected readonly articleId = this.route.snapshot.paramMap.get('id');
  protected readonly isEditing = this.articleId !== null;
  protected readonly article = this.articleId ? this.articlesService.getById(this.articleId) : undefined;
  protected readonly categories = ARTICLE_CATEGORIES;
  protected readonly canPublish = computed(() => this.permissions.hasPermission('Content.Publish'));

  protected readonly successMessageKey = signal<BlogCopyKey | null>(null);
  protected readonly submitted = signal(false);

  protected readonly successMessage = computed(() => {
    const key = this.successMessageKey();
    return key ? this.text(key) : '';
  });

  protected readonly form: FormGroup<ArticleFormControls> = this.formBuilder.group<ArticleFormControls>({
    title: this.formBuilder.nonNullable.control('', [Validators.required, Validators.minLength(3), Validators.maxLength(140)]),
    slug: this.formBuilder.nonNullable.control('', [
      Validators.required,
      Validators.maxLength(100),
      slugFormatValidator,
      uniqueSlugValidator((slug, exceptId) => this.articlesService.slugExists(slug, exceptId), this.articleId ?? undefined)
    ]),
    excerpt: this.formBuilder.nonNullable.control('', Validators.maxLength(320)),
    content: this.formBuilder.nonNullable.control('', [Validators.required, Validators.maxLength(10000)]),
    featuredImageUrl: this.formBuilder.nonNullable.control('', [Validators.maxLength(500), imageUrlValidator]),
    category: this.formBuilder.nonNullable.control('', Validators.required),
    author: this.formBuilder.nonNullable.control('', [Validators.required, Validators.maxLength(120)]),
    tags: this.formBuilder.nonNullable.control('', Validators.maxLength(240)),
    seoTitle: this.formBuilder.nonNullable.control('', Validators.maxLength(70)),
    seoDescription: this.formBuilder.nonNullable.control('', Validators.maxLength(160)),
    status: this.formBuilder.nonNullable.control<ArticleStatus>('draft')
  });

  constructor() {
    if (this.articleId && !this.article) {
      void this.router.navigateByUrl('/content/blog');
    }
    if (this.article) {
      this.form.patchValue({
        title: this.article.title,
        slug: this.article.slug,
        excerpt: this.article.excerpt,
        content: this.article.content,
        featuredImageUrl: this.article.featuredImageUrl,
        category: this.article.category,
        author: this.article.author,
        tags: this.article.tags.join(', '),
        seoTitle: this.article.seoTitle,
        seoDescription: this.article.seoDescription,
        status: this.article.status
      });
    }
    if (!this.canPublish()) {
      this.form.controls.status.disable();
    }
  }

  protected text(key: BlogCopyKey): string {
    return BLOG_COPY[this.i18n.language()][key];
  }

  protected hasError(controlName: keyof ArticleFormControls, errorCode: string): boolean {
    const control = this.form.controls[controlName];
    return control.hasError(errorCode) && (control.touched || this.submitted());
  }

  protected saveArticle(): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();
    this.successMessageKey.set(null);
    if (this.form.invalid) {
      return;
    }

    const values = this.form.getRawValue();
    const tags = [...new Set(
      values.tags
        .split(',')
        .map(tag => tag.trim())
        .filter(tag => tag.length > 0)
    )];
    const draft = {
      title: values.title.trim(),
      slug: values.slug.trim(),
      excerpt: values.excerpt.trim(),
      content: values.content.trim(),
      featuredImageUrl: values.featuredImageUrl.trim(),
      category: values.category as ArticleCategory,
      author: values.author.trim(),
      tags,
      seoTitle: values.seoTitle.trim(),
      seoDescription: values.seoDescription.trim(),
      status: this.canPublish() ? values.status : (this.article?.status ?? 'draft')
    };

    const saved = this.articleId
      ? this.articlesService.update(this.articleId, draft)
      : this.articlesService.create(draft);

    if (saved) {
      this.notifications.success(this.text(this.isEditing ? 'updatedLocally' : 'createdLocally'));
      this.successMessageKey.set(this.isEditing ? 'updatedLocally' : 'createdLocally');
      void this.router.navigateByUrl('/content/blog');
    }
  }
}

import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators, type ValidatorFn } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LucideCheck, LucideChevronDown, LucideImages } from '@lucide/angular';
import { AdminLanguageService } from '../../admin-language.service';
import { NotificationService } from '../../access-control/services/notification.service';
import { PermissionService } from '../../access-control/services/permission.service';
import type { BannerStatus, BannerType } from './banner.models';
import { BANNERS_COPY, type BannersCopyKey } from './banners.copy';
import { BannersService } from './banners.service';

interface BannerFormControls {
  title: FormControl<string>;
  subtitle: FormControl<string>;
  type: FormControl<BannerType>;
  imageUrl: FormControl<string>;
  mobileImageUrl: FormControl<string>;
  targetLink: FormControl<string>;
  ctaText: FormControl<string>;
  displayOrder: FormControl<number>;
  status: FormControl<BannerStatus>;
  startDate: FormControl<string>;
  endDate: FormControl<string>;
}

const imageUrlValidator: ValidatorFn = control => {
  const value = String(control.value ?? '').trim();
  if (!value) {
    return null;
  }
  return /^https?:\/\/\S+$/i.test(value) ? null : { imageUrl: true };
};

const targetLinkValidator: ValidatorFn = control => {
  const value = String(control.value ?? '').trim();
  if (!value) {
    return null;
  }
  return /^(https?:\/\/\S+|\/\S*)$/i.test(value) ? null : { targetLink: true };
};

const dateRangeValidator: ValidatorFn = group => {
  const start = String(group.get('startDate')?.value ?? '');
  const end = String(group.get('endDate')?.value ?? '');
  return start && end && end < start ? { dateRange: true } : null;
};

@Component({
  selector: 'app-banner-form-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LucideCheck, LucideChevronDown, LucideImages],
  templateUrl: './banner-form-page.html',
  styleUrl: './banner-form-page.css'
})
export class BannerFormPage {
  private readonly formBuilder = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly bannersService = inject(BannersService);
  private readonly notifications = inject(NotificationService);
  private readonly permissions = inject(PermissionService);
  protected readonly i18n = inject(AdminLanguageService);

  protected readonly bannerId = this.route.snapshot.paramMap.get('id');
  protected readonly isEditing = this.bannerId !== null;
  protected readonly banner = this.bannerId ? this.bannersService.getById(this.bannerId) : undefined;
  protected readonly canPublish = computed(() => this.permissions.hasPermission('Content.Publish'));

  protected readonly successMessageKey = signal<BannersCopyKey | null>(null);
  protected readonly submitted = signal(false);

  protected readonly successMessage = computed(() => {
    const key = this.successMessageKey();
    return key ? this.text(key) : '';
  });

  protected readonly form: FormGroup<BannerFormControls> = this.formBuilder.group<BannerFormControls>({
    title: this.formBuilder.nonNullable.control('', [Validators.required, Validators.minLength(3), Validators.maxLength(120)]),
    subtitle: this.formBuilder.nonNullable.control('', Validators.maxLength(200)),
    type: this.formBuilder.nonNullable.control<BannerType>('banner'),
    imageUrl: this.formBuilder.nonNullable.control('', [Validators.required, Validators.maxLength(500), imageUrlValidator]),
    mobileImageUrl: this.formBuilder.nonNullable.control('', [Validators.maxLength(500), imageUrlValidator]),
    targetLink: this.formBuilder.nonNullable.control('', [Validators.maxLength(500), targetLinkValidator]),
    ctaText: this.formBuilder.nonNullable.control('', Validators.maxLength(40)),
    displayOrder: this.formBuilder.nonNullable.control(this.bannersService.nextDisplayOrder(), [Validators.required, Validators.min(0)]),
    status: this.formBuilder.nonNullable.control<BannerStatus>('active'),
    startDate: this.formBuilder.nonNullable.control(''),
    endDate: this.formBuilder.nonNullable.control('')
  }, { validators: dateRangeValidator });

  constructor() {
    if (this.bannerId && !this.banner) {
      void this.router.navigateByUrl('/content/banners');
    }
    if (this.banner) {
      this.form.patchValue({
        title: this.banner.title,
        subtitle: this.banner.subtitle,
        type: this.banner.type,
        imageUrl: this.banner.imageUrl,
        mobileImageUrl: this.banner.mobileImageUrl,
        targetLink: this.banner.targetLink,
        ctaText: this.banner.ctaText,
        displayOrder: this.banner.displayOrder,
        status: this.banner.status,
        startDate: this.banner.startDate ?? '',
        endDate: this.banner.endDate ?? ''
      });
    }
    if (!this.canPublish()) {
      this.form.controls.status.disable();
    }
  }

  protected text(key: BannersCopyKey): string {
    return BANNERS_COPY[this.i18n.language()][key];
  }

  protected hasError(controlName: keyof BannerFormControls, errorCode: string): boolean {
    const control = this.form.controls[controlName];
    return control.hasError(errorCode) && (control.touched || this.submitted());
  }

  protected hasDateRangeError(): boolean {
    if (!this.form.hasError('dateRange')) {
      return false;
    }
    const { startDate, endDate } = this.form.controls;
    return this.submitted() || startDate.touched || endDate.touched;
  }

  protected previewUrl(): string {
    const control = this.form.controls.imageUrl;
    return control.valid ? control.value.trim() : '';
  }

  protected mobilePreviewUrl(): string {
    const control = this.form.controls.mobileImageUrl;
    return control.valid ? control.value.trim() : '';
  }

  protected saveBanner(): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();
    this.successMessageKey.set(null);
    if (this.form.invalid) {
      return;
    }

    const values = this.form.getRawValue();
    const draft = {
      title: values.title.trim(),
      subtitle: values.subtitle.trim(),
      type: values.type,
      imageUrl: values.imageUrl.trim(),
      mobileImageUrl: values.mobileImageUrl.trim(),
      targetLink: values.targetLink.trim(),
      ctaText: values.ctaText.trim(),
      displayOrder: Number(values.displayOrder),
      status: this.canPublish() ? values.status : (this.banner?.status ?? 'inactive'),
      startDate: values.startDate || undefined,
      endDate: values.endDate || undefined
    };

    const saved = this.bannerId
      ? this.bannersService.update(this.bannerId, draft)
      : this.bannersService.create(draft);

    if (saved) {
      this.notifications.success(this.text(this.isEditing ? 'updatedLocally' : 'createdLocally'));
      this.successMessageKey.set(this.isEditing ? 'updatedLocally' : 'createdLocally');
      void this.router.navigateByUrl('/content/banners');
    }
  }
}

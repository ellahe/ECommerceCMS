import { Component, inject, signal } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LucideChevronDown, LucideMegaphone, LucideTrash2 } from '@lucide/angular';
import { AdminLanguageService } from '../admin-language.service';
import { CAMPAIGNS_COPY, type CampaignsCopyKey } from './campaigns.copy';
import { CampaignsService } from './campaigns.service';
import { DiscountsService } from '../discounts/discounts.service';
import { NotificationService } from '../access-control/services/notification.service';
import type { Campaign, CampaignDraft, CampaignDiscountReference, CampaignScope } from './campaign.models';

interface CampaignFormControls {
  name: FormControl<string>;
  description: FormControl<string>;
  startDate: FormControl<string>;
  endDate: FormControl<string>;
  status: FormControl<'active' | 'inactive'>;
  scope: FormControl<CampaignScope>;
  productIds: FormArray<FormControl<string>>;
  categoryIds: FormArray<FormControl<string>>;
  discountIds: FormArray<FormControl<string>>;
}

@Component({
  selector: 'app-campaign-form-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LucideChevronDown, LucideMegaphone, LucideTrash2],
  templateUrl: './campaign-form-page.html',
  styleUrl: './campaign-form-page.css'
})
export class CampaignFormPage {
  private readonly formBuilder = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  protected readonly campaignsService = inject(CampaignsService);
  private readonly discountsService = inject(DiscountsService);
  protected readonly notifications = inject(NotificationService);
  protected readonly i18n = inject(AdminLanguageService);

  protected readonly campaignId = this.route.snapshot.paramMap.get('id');
  protected readonly isEditing = this.campaignId !== null;
  protected readonly campaign = this.campaignId ? this.campaignsService.getById(this.campaignId) : undefined;
  protected readonly submitted = signal(false);

  protected readonly discounts = this.discountsService.discounts;

  protected readonly form: FormGroup<CampaignFormControls> = this.formBuilder.group<CampaignFormControls>({
    name: this.formBuilder.nonNullable.control('', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]),
    description: this.formBuilder.nonNullable.control(''),
    startDate: this.formBuilder.nonNullable.control('', Validators.required),
    endDate: this.formBuilder.nonNullable.control('', Validators.required),
    status: this.formBuilder.nonNullable.control<'active' | 'inactive'>('active'),
    scope: this.formBuilder.nonNullable.control<CampaignScope>('order', Validators.required),
    productIds: this.formBuilder.array<FormControl<string>>([]),
    categoryIds: this.formBuilder.array<FormControl<string>>([]),
    discountIds: this.formBuilder.array<FormControl<string>>([])
  });

  constructor() {
    const today = new Date().toISOString().slice(0, 16);
    const nextMonth = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16);

    if (this.campaignId && !this.campaign) {
      void this.router.navigateByUrl('/discounts/campaigns');
      return;
    }
    if (this.campaign) {
      this.form.patchValue({
        name: this.campaign.name,
        description: this.campaign.description ?? '',
        startDate: this.campaign.startDate.slice(0, 16),
        endDate: this.campaign.endDate.slice(0, 16),
        status: this.campaign.status === 'active' ? 'active' : 'inactive',
        scope: this.campaign.scope
      });
      (this.campaign.productIds ?? []).forEach(id => this.productIds.push(this.formBuilder.nonNullable.control(id)));
      (this.campaign.categoryIds ?? []).forEach(id => this.categoryIds.push(this.formBuilder.nonNullable.control(id)));
      this.campaign.discounts.forEach(ref => this.discountIds.push(this.formBuilder.nonNullable.control(ref.discountId)));
    } else {
      this.form.controls.startDate.setValue(today);
      this.form.controls.endDate.setValue(nextMonth);
    }

    this.form.controls.scope.valueChanges.subscribe(() => {
      if (this.form.controls.scope.value !== 'products') {
        while (this.productIds.length > 0) {
          this.productIds.removeAt(0);
        }
      }
      if (this.form.controls.scope.value !== 'categories') {
        while (this.categoryIds.length > 0) {
          this.categoryIds.removeAt(0);
        }
      }
    });
  }

  protected text(key: CampaignsCopyKey): string {
    return CAMPAIGNS_COPY[this.i18n.language()][key];
  }

  protected hasError(controlName: keyof CampaignFormControls, errorCode: string): boolean {
    const control = this.form.controls[controlName];
    return control.hasError(errorCode) && (control.touched || this.submitted());
  }

  protected isDateRangeValid(): boolean {
    const start = this.form.controls.startDate.value;
    const end = this.form.controls.endDate.value;
    return !start || !end || new Date(end) > new Date(start);
  }

  protected isStartDateValid(): boolean {
    const start = this.form.controls.startDate.value;
    return !start || new Date(start) >= new Date(new Date().setHours(0, 0, 0, 0));
  }

  protected isScopeOrder(): boolean {
    return this.form.controls.scope.value === 'order';
  }

  protected isScopeProducts(): boolean {
    return this.form.controls.scope.value === 'products';
  }

  protected isScopeCategories(): boolean {
    return this.form.controls.scope.value === 'categories';
  }

  protected get productIds(): FormArray {
    return this.form.controls.productIds;
  }

  protected get categoryIds(): FormArray {
    return this.form.controls.categoryIds;
  }

  protected get discountIds(): FormArray {
    return this.form.controls.discountIds;
  }

  protected addProductId(productId: string): void {
    if (!this.productIds.controls.some(c => c.value === productId)) {
      this.productIds.push(this.formBuilder.nonNullable.control(productId));
    }
  }

  protected removeProductId(index: number): void {
    this.productIds.removeAt(index);
  }

  protected addCategoryId(categoryId: string): void {
    if (!this.categoryIds.controls.some(c => c.value === categoryId)) {
      this.categoryIds.push(this.formBuilder.nonNullable.control(categoryId));
    }
  }

  protected removeCategoryId(index: number): void {
    this.categoryIds.removeAt(index);
  }

  protected addDiscountId(discountId: string): void {
    if (!this.discountIds.controls.some(c => c.value === discountId)) {
      this.discountIds.push(this.formBuilder.nonNullable.control(discountId));
    }
  }

  protected removeDiscountId(index: number): void {
    this.discountIds.removeAt(index);
  }

  protected discountLabel(discountId: string): string {
    const discount = this.discountsService.getById(discountId);
    return discount ? `${discount.code} · ${discount.name}` : discountId;
  }

  protected isDiscountSelected(discountId: string): boolean {
    return this.discountIds.controls.some(c => c.value === discountId);
  }

  protected toggleDiscount(discountId: string): void {
    if (this.isDiscountSelected(discountId)) {
      const index = this.discountIds.controls.findIndex(c => c.value === discountId);
      this.discountIds.removeAt(index);
    } else {
      this.addDiscountId(discountId);
    }
  }

  protected saveCampaign(): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();

    if (this.form.invalid || !this.isDateRangeValid() || !this.isStartDateValid()) {
      return;
    }

    const values = this.form.getRawValue();
    const discountRefs: CampaignDiscountReference[] = this.discountIds.controls.map(control => {
      const discount = this.discountsService.getById(control.value);
      return {
        discountId: control.value,
        code: discount?.code ?? control.value,
        name: discount?.name ?? '',
        type: discount?.type ?? 'percentage',
        value: discount?.value ?? 0
      };
    });

    const draft: CampaignDraft = {
      name: values.name.trim(),
      description: values.description.trim() || undefined,
      startDate: values.startDate,
      endDate: values.endDate,
      status: values.status,
      scope: values.scope,
      productIds: this.isScopeProducts() ? this.productIds.controls.map(c => c.value) : undefined,
      categoryIds: this.isScopeCategories() ? this.categoryIds.controls.map(c => c.value) : undefined,
      discounts: discountRefs
    };

    const saved = this.campaignId
      ? this.campaignsService.update(this.campaignId, draft)
      : this.campaignsService.create(draft);

    if (saved) {
      const key = this.isEditing ? 'updatedLocally' : 'createdLocally';
      this.notifications.success(this.text(key));
      void this.router.navigateByUrl('/discounts/campaigns');
    }
  }
}

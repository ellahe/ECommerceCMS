import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators, type ValidatorFn } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LucideCheck, LucideSettings, LucideTruck, LucideWallet } from '@lucide/angular';
import { AdminLanguageService } from '../admin-language.service';
import { NotificationService } from '../access-control/services/notification.service';
import type { ShippingMethodDraft } from './shipping-method.models';
import { SHIPPING_METHODS_COPY, type ShippingMethodsCopyKey } from './shipping-methods.copy';
import { ShippingMethodsService } from './shipping-methods.service';

interface ShippingMethodFormControls {
  name: FormControl<string>;
  description: FormControl<string>;
  cost: FormControl<number>;
  estimatedDeliveryTime: FormControl<string>;
  isActive: FormControl<boolean>;
}

const uniqueNameValidator = (nameExists: (name: string, exceptId?: string) => boolean, exceptId?: string): ValidatorFn => control => {
  const value = String(control.value ?? '').trim();
  return value && nameExists(value, exceptId) ? { nameTaken: true } : null;
};

@Component({
  selector: 'app-shipping-method-form-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LucideCheck, LucideSettings, LucideTruck, LucideWallet],
  templateUrl: './shipping-method-form-page.html',
  styleUrl: './shipping-method-form-page.css'
})
export class ShippingMethodFormPage {
  private readonly formBuilder = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly methodsService = inject(ShippingMethodsService);
  private readonly notifications = inject(NotificationService);
  protected readonly i18n = inject(AdminLanguageService);

  protected readonly methodId = this.route.snapshot.paramMap.get('id');
  protected readonly isEditing = this.methodId !== null;
  protected readonly method = this.methodId ? this.methodsService.getById(this.methodId) : undefined;
  protected readonly submitted = signal(false);

  protected readonly form: FormGroup<ShippingMethodFormControls> = this.formBuilder.group<ShippingMethodFormControls>({
    name: this.formBuilder.nonNullable.control('', [
      Validators.required,
      Validators.minLength(2),
      Validators.maxLength(120),
      uniqueNameValidator((name, exceptId) => this.methodsService.nameExists(name, exceptId), this.methodId ?? undefined)
    ]),
    description: this.formBuilder.nonNullable.control('', Validators.maxLength(500)),
    cost: this.formBuilder.nonNullable.control(0, [Validators.required, Validators.min(0)]),
    estimatedDeliveryTime: this.formBuilder.nonNullable.control('', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]),
    isActive: this.formBuilder.nonNullable.control(true)
  });

  constructor() {
    if (this.methodId && !this.method) {
      void this.router.navigateByUrl('/shipping/methods');
      return;
    }
    if (this.method) {
      this.form.patchValue({
        name: this.method.name,
        description: this.method.description ?? '',
        cost: this.method.cost,
        estimatedDeliveryTime: this.method.estimatedDeliveryTime,
        isActive: this.method.isActive
      });
    }
  }

  protected text(key: ShippingMethodsCopyKey): string {
    return SHIPPING_METHODS_COPY[this.i18n.language()][key];
  }

  protected hasError(controlName: keyof ShippingMethodFormControls, errorCode: string): boolean {
    const control = this.form.controls[controlName];
    return control.hasError(errorCode) && (control.touched || this.submitted());
  }

  protected saveMethod(): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();

    if (this.form.invalid) {
      return;
    }

    const values = this.form.getRawValue();
    const draft: ShippingMethodDraft = {
      name: values.name.trim(),
      description: values.description.trim() || undefined,
      cost: values.cost,
      estimatedDeliveryTime: values.estimatedDeliveryTime.trim(),
      isActive: values.isActive
    };

    const saved = this.methodId
      ? this.methodsService.update(this.methodId, draft)
      : this.methodsService.create(draft);

    if (saved) {
      this.notifications.success(this.text(this.isEditing ? 'updatedLocally' : 'createdLocally'));
      void this.router.navigateByUrl('/shipping/methods');
    }
  }
}

import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators, type AbstractControl, type ValidationErrors, type ValidatorFn } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LucideArrowDown, LucideArrowUp, LucideCheck, LucideChevronDown, LucideListTree, LucidePencil, LucidePlus, LucideTrash2 } from '@lucide/angular';
import { AdminLanguageService } from '../../admin-language.service';
import { NotificationService } from '../../access-control/services/notification.service';
import { PermissionService } from '../../access-control/services/permission.service';
import {
  MENU_LOCATIONS,
  MENU_MAX_DEPTH,
  type MenuDraft,
  type MenuItem,
  type MenuItemLinkType,
  type MenuLocation,
  type MenuStatus
} from './menu.models';
import {
  canMoveMenuItem,
  flattenMenuTree,
  getDescendantIds,
  moveMenuItem,
  nextMenuItemOrder,
  validateMenuItem,
  type MenuItemInput,
  type MenuItemValidationError
} from './menu-item.utils';
import { MENUS_COPY, type MenusCopyKey } from './menus.copy';
import { MenusService } from './menus.service';

interface MenuFormControls {
  name: FormControl<string>;
  location: FormControl<MenuLocation>;
  description: FormControl<string>;
  status: FormControl<MenuStatus>;
}

interface MenuItemFormControls {
  label: FormControl<string>;
  url: FormControl<string>;
  linkType: FormControl<MenuItemLinkType>;
  parentId: FormControl<string>;
  displayOrder: FormControl<number>;
  status: FormControl<MenuStatus>;
  openInNewTab: FormControl<boolean>;
}

const itemUrlValidator: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
  const linkType = group.get('linkType')?.value as MenuItemLinkType;
  const url = String(group.get('url')?.value ?? '').trim();
  if (!url) {
    return null;
  }
  const valid = linkType === 'internal' ? /^\/\S*$/.test(url) : /^https?:\/\/\S+$/i.test(url);
  return valid ? null : { urlInvalid: true };
};

@Component({
  selector: 'app-menu-form-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LucideArrowDown, LucideArrowUp, LucideCheck, LucideChevronDown, LucideListTree, LucidePencil, LucidePlus, LucideTrash2],
  templateUrl: './menu-form-page.html',
  styleUrl: './menu-form-page.css'
})
export class MenuFormPage {
  private readonly formBuilder = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly menusService = inject(MenusService);
  private readonly notifications = inject(NotificationService);
  private readonly permissions = inject(PermissionService);
  protected readonly i18n = inject(AdminLanguageService);

  protected readonly menuId = this.route.snapshot.paramMap.get('id');
  protected readonly isEditing = this.menuId !== null;
  protected readonly menu = this.menuId ? this.menusService.getById(this.menuId) : undefined;
  protected readonly canPublish = computed(() => this.permissions.hasPermission('Content.Publish'));
  protected readonly locations = MENU_LOCATIONS;
  protected readonly maxDepth = MENU_MAX_DEPTH;

  protected readonly successMessageKey = signal<MenusCopyKey | null>(null);
  protected readonly submitted = signal(false);
  protected readonly items = signal<MenuItem[]>([]);
  protected readonly itemsError = signal<MenusCopyKey | null>(null);
  protected readonly itemEditorOpen = signal(false);
  protected readonly editingItemId = signal<string | null>(null);
  protected readonly itemSubmitted = signal(false);
  protected readonly itemError = signal<MenuItemValidationError>(null);

  protected readonly successMessage = computed(() => {
    const key = this.successMessageKey();
    return key ? this.text(key) : '';
  });
  protected readonly itemErrorText = computed(() => {
    const error = this.itemError();
    return error ? this.text(error) : '';
  });
  protected readonly structure = computed(() => flattenMenuTree(this.items()));
  protected readonly parentOptions = computed(() => {
    const editingId = this.editingItemId();
    const excluded = editingId ? getDescendantIds(this.items(), editingId) : new Set<string>();
    return flattenMenuTree(this.items())
      .filter(node => node.id !== editingId && !excluded.has(node.id) && node.depth < MENU_MAX_DEPTH)
      .map(node => ({ id: node.id, label: `${'— '.repeat(node.depth - 1)}${node.label}` }));
  });

  private readonly uniqueNameValidator = (control: AbstractControl): ValidationErrors | null => {
    const value = String(control.value ?? '').trim();
    if (!value || value.length < 3) {
      return null;
    }
    return this.menusService.nameExists(value, this.menuId ?? undefined) ? { duplicateMenuName: true } : null;
  };

  protected readonly form: FormGroup<MenuFormControls> = this.formBuilder.group<MenuFormControls>({
    name: this.formBuilder.nonNullable.control('', [Validators.required, Validators.minLength(3), Validators.maxLength(80), this.uniqueNameValidator]),
    location: this.formBuilder.nonNullable.control<MenuLocation>('header'),
    description: this.formBuilder.nonNullable.control('', Validators.maxLength(240)),
    status: this.formBuilder.nonNullable.control<MenuStatus>('active')
  });

  protected readonly itemForm: FormGroup<MenuItemFormControls> = this.formBuilder.group<MenuItemFormControls>({
    label: this.formBuilder.nonNullable.control('', [Validators.required, Validators.maxLength(60)]),
    url: this.formBuilder.nonNullable.control('', Validators.required),
    linkType: this.formBuilder.nonNullable.control<MenuItemLinkType>('internal'),
    parentId: this.formBuilder.nonNullable.control(''),
    displayOrder: this.formBuilder.nonNullable.control(1, [Validators.required, Validators.min(0)]),
    status: this.formBuilder.nonNullable.control<MenuStatus>('active'),
    openInNewTab: this.formBuilder.nonNullable.control(false)
  }, { validators: itemUrlValidator });

  constructor() {
    if (this.menuId && !this.menu) {
      void this.router.navigateByUrl('/content/menus');
    }
    if (this.menu) {
      this.form.patchValue({
        name: this.menu.name,
        location: this.menu.location,
        description: this.menu.description,
        status: this.menu.status
      });
      this.items.set(this.menu.items.map(item => ({ ...item })));
    }
    if (!this.canPublish()) {
      this.form.controls.status.disable();
      this.itemForm.controls.status.disable();
    }
  }

  protected text(key: MenusCopyKey): string {
    return MENUS_COPY[this.i18n.language()][key];
  }

  protected hasError(controlName: keyof MenuFormControls, errorCode: string): boolean {
    const control = this.form.controls[controlName];
    return control.hasError(errorCode) && (control.touched || this.submitted());
  }

  protected hasItemError(controlName: keyof MenuItemFormControls, errorCode: string): boolean {
    const control = this.itemForm.controls[controlName];
    return control.hasError(errorCode) && (control.touched || this.itemSubmitted());
  }

  protected hasItemUrlError(): boolean {
    return this.itemForm.hasError('urlInvalid') &&
      (this.itemSubmitted() || this.itemForm.controls.url.touched || this.itemForm.controls.linkType.touched);
  }

  protected canMove(item: MenuItem, direction: -1 | 1): boolean {
    return canMoveMenuItem(this.items(), item.id, direction);
  }

  protected startAddItem(parentId: string | null = null): void {
    this.editingItemId.set(null);
    this.itemSubmitted.set(false);
    this.itemError.set(null);
    this.itemForm.reset({
      label: '',
      url: '',
      linkType: 'internal',
      parentId: parentId ?? '',
      displayOrder: nextMenuItemOrder(this.items(), parentId),
      status: this.canPublish() ? 'active' : 'inactive',
      openInNewTab: false
    });
    if (!this.canPublish()) {
      this.itemForm.controls.status.disable();
    }
    this.itemEditorOpen.set(true);
  }

  protected startEditItem(item: MenuItem): void {
    this.editingItemId.set(item.id);
    this.itemSubmitted.set(false);
    this.itemError.set(null);
    this.itemForm.reset({
      label: item.label,
      url: item.url,
      linkType: item.linkType,
      parentId: item.parentId ?? '',
      displayOrder: item.displayOrder,
      status: item.status,
      openInNewTab: item.openInNewTab
    });
    if (!this.canPublish()) {
      this.itemForm.controls.status.disable();
    }
    this.itemEditorOpen.set(true);
  }

  protected cancelItemEditor(): void {
    this.itemEditorOpen.set(false);
    this.editingItemId.set(null);
    this.itemSubmitted.set(false);
    this.itemError.set(null);
  }

  protected saveItem(): void {
    this.itemSubmitted.set(true);
    this.itemForm.markAllAsTouched();
    this.itemError.set(null);
    if (this.itemForm.invalid) {
      return;
    }

    const values = this.itemForm.getRawValue();
    const editingId = this.editingItemId();
    const existing = editingId ? this.items().find(item => item.id === editingId) : undefined;
    const input: MenuItemInput = {
      label: values.label.trim(),
      url: values.url.trim(),
      linkType: values.linkType,
      parentId: values.parentId || null,
      displayOrder: Number(values.displayOrder),
      status: this.canPublish() ? values.status : (existing?.status ?? 'inactive'),
      openInNewTab: values.openInNewTab
    };

    const validationError = validateMenuItem(this.items(), input, editingId);
    if (validationError) {
      this.itemError.set(validationError);
      return;
    }

    if (editingId) {
      this.items.update(items => items.map(item => item.id === editingId ? { ...item, ...input } : item));
      this.notifications.success(this.text('itemUpdated'));
    } else {
      this.items.update(items => [...items, { id: crypto.randomUUID(), ...input }]);
      this.notifications.success(this.text('itemAdded'));
    }
    this.cancelItemEditor();
  }

  protected removeItem(item: MenuItem): void {
    const removed = new Set([item.id, ...getDescendantIds(this.items(), item.id)]);
    this.items.update(items => items.filter(candidate => !removed.has(candidate.id)));
    if (this.editingItemId() && removed.has(this.editingItemId()!)) {
      this.cancelItemEditor();
    }
    this.notifications.success(this.text('itemRemoved'));
  }

  protected moveItem(item: MenuItem, direction: -1 | 1): void {
    if (!this.canMove(item, direction)) {
      return;
    }
    this.items.update(items => moveMenuItem(items, item.id, direction));
  }

  protected saveMenu(): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();
    this.successMessageKey.set(null);
    this.itemsError.set(null);
    if (this.form.invalid) {
      return;
    }

    const items = this.items();
    if (items.some(item => validateMenuItem(items, item, item.id) !== null)) {
      this.itemsError.set('invalidItems');
      return;
    }

    const values = this.form.getRawValue();
    const draft: MenuDraft = {
      name: values.name.trim(),
      location: values.location,
      description: values.description.trim(),
      status: this.canPublish() ? values.status : (this.menu?.status ?? 'inactive'),
      items: items.map(item => ({ ...item, label: item.label.trim(), url: item.url.trim() }))
    };

    const saved = this.menuId
      ? this.menusService.update(this.menuId, draft)
      : this.menusService.create(draft);
    if (saved) {
      this.notifications.success(this.text(this.isEditing ? 'menuUpdated' : 'menuCreated'));
      this.successMessageKey.set(this.isEditing ? 'menuUpdated' : 'menuCreated');
      void this.router.navigateByUrl('/content/menus');
    }
  }
}

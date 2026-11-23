import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideCheck, LucideChevronDown, LucidePlus, LucideSearch, LucideTrash2, LucideUserRoundCog } from '@lucide/angular';
import { AdminLanguageService } from '../admin-language.service';
import { customerText, type CustomerCopyKey } from './customers.copy';
import type { CustomerGroup } from './customer.models';
import { HasPermissionDirective } from '../access-control/directives/has-permission.directive';
import { NotificationService } from '../access-control/services/notification.service';
import { CustomerGroupsService } from './customer-groups.service';
import { CustomersService } from './customers.service';
import { ConfirmDialog } from '../access-control/shared/components/confirm-dialog';

interface GroupFormControls {
  name: FormControl<string>;
  description: FormControl<string>;
  discountPercent: FormControl<number>;
  isActive: FormControl<boolean>;
}

@Component({
  selector: 'app-customer-groups-page',
  standalone: true,
  imports: [ReactiveFormsModule, HasPermissionDirective, ConfirmDialog, LucideCheck, LucideChevronDown, LucidePlus, LucideSearch, LucideTrash2, LucideUserRoundCog],
  templateUrl: './customer-groups-page.html',
  styleUrl: './customer-groups-page.css'
})
export class CustomerGroupsPage {
  protected readonly i18n = inject(AdminLanguageService);
  private readonly groupsService = inject(CustomerGroupsService);
  private readonly customersService = inject(CustomersService);
  private readonly notifications = inject(NotificationService);
  private readonly formBuilder = inject(FormBuilder);

  protected readonly searchTerm = signal('');
  protected readonly page = signal(1);
  protected readonly pageSize = 7;
  protected readonly pendingDelete = signal<string | null>(null);
  protected readonly addingGroup = signal(false);
  protected readonly groupForm: FormGroup<GroupFormControls> = this.formBuilder.group<GroupFormControls>({
    name: this.formBuilder.nonNullable.control('', [Validators.required, Validators.minLength(2), Validators.maxLength(60)]),
    description: this.formBuilder.nonNullable.control(''),
    discountPercent: this.formBuilder.nonNullable.control(0, [Validators.required, Validators.min(0), Validators.max(100)]),
    isActive: this.formBuilder.nonNullable.control(true)
  });

  protected readonly filteredGroups = computed(() => {
    const search = this.searchTerm().trim().toLocaleLowerCase();
    return this.groupsService.groups().filter(group =>
      !search || group.name.toLocaleLowerCase().includes(search) || (group.description ?? '').toLocaleLowerCase().includes(search)
    );
  });
  protected readonly totalPages = computed(() => Math.max(1, Math.ceil(this.filteredGroups().length / this.pageSize)));
  protected readonly visibleGroups = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.filteredGroups().slice(start, start + this.pageSize);
  });
  protected readonly firstVisible = computed(() => this.filteredGroups().length ? (this.page() - 1) * this.pageSize + 1 : 0);
  protected readonly lastVisible = computed(() => Math.min(this.page() * this.pageSize, this.filteredGroups().length));

  protected text(key: CustomerCopyKey): string {
    return customerText(this.i18n.language(), key);
  }

  protected customerCount(groupId: string): number {
    return this.customersService.customers().filter(customer => customer.groupId === groupId).length;
  }

  protected formatDiscount(percent: number): string {
    return percent > 0 ? `−${percent}%` : '0%';
  }

  protected updateSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
    this.page.set(1);
  }

  protected clearFilters(): void {
    this.searchTerm.set('');
    this.page.set(1);
  }

  protected goToPage(page: number): void {
    this.page.set(Math.min(Math.max(page, 1), this.totalPages()));
  }

  protected confirmDelete(id: string): void {
    this.pendingDelete.set(id);
  }

  protected deleteGroup(): void {
    const id = this.pendingDelete();
    if (!id) {
      return;
    }
    const count = this.customerCount(id);
    if (count > 0) {
      this.notifications.error(this.text('confirmDeleteGroup'));
      return;
    }
    this.groupsService.delete(id, this.customerCount(id));
    this.pendingDelete.set(null);
    this.goToPage(this.page());
    this.notifications.success(this.text('groupDeleted'));
  }

  protected toggleAddGroup(): void {
    this.addingGroup.update(v => !v);
    if (!this.addingGroup()) {
      this.groupForm.reset({ name: '', description: '', discountPercent: 0, isActive: true });
    }
  }

  protected addGroup(): void {
    this.groupForm.markAllAsTouched();
    if (this.groupForm.invalid) {
      return;
    }
    if (this.groupsService.nameExists(this.groupForm.controls.name.value)) {
      this.groupForm.controls.name.setErrors({ ...this.groupForm.controls.name.errors, duplicate: true });
      this.groupForm.controls.name.markAsTouched();
      return;
    }
    this.groupsService.create({
      name: this.groupForm.controls.name.value,
      description: this.groupForm.controls.description.value || undefined,
      discountPercent: this.groupForm.controls.discountPercent.value,
      isActive: this.groupForm.controls.isActive.value
    });
    this.groupForm.reset({ name: '', description: '', discountPercent: 0, isActive: true });
    this.addingGroup.set(false);
    this.notifications.success(this.text('groupSaved'));
  }
}

import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideEye, LucidePencil, LucidePlus, LucideSearch, LucideTrash2, LucideUserRoundCheck } from '@lucide/angular';
import { AdminLanguageService } from '../../../admin-language.service';
import { accessText, localizedRoleName } from '../../i18n/access-control.copy';
import type { AccessCopyKey } from '../../i18n/access-control.copy';
import type { Role, User } from '../../models/access-control.models';
import { HasPermissionDirective } from '../../directives/has-permission.directive';
import { NotificationService } from '../../services/notification.service';
import { RolesService } from '../../services/roles.service';
import { UsersService } from '../../services/users.service';
import { ConfirmDialog } from '../../shared/components/confirm-dialog';

@Component({
  selector: 'app-users-list-page',
  standalone: true,
  imports: [RouterLink, HasPermissionDirective, ConfirmDialog, LucideEye, LucidePencil, LucidePlus, LucideSearch, LucideTrash2, LucideUserRoundCheck],
  templateUrl: './users-list-page.html',
  styleUrl: './users-list-page.css'
})
export class UsersListPage {
  protected readonly i18n = inject(AdminLanguageService);
  private readonly usersService = inject(UsersService);
  private readonly rolesService = inject(RolesService);
  private readonly notifications = inject(NotificationService);

  protected readonly roles = this.rolesService.roles;
  protected readonly searchTerm = signal('');
  protected readonly roleFilter = signal('all');
  protected readonly statusFilter = signal<'all' | 'active' | 'inactive'>('all');
  protected readonly page = signal(1);
  protected readonly pageSize = 7;
  protected readonly detailsUser = signal<User | null>(null);
  protected readonly pendingDelete = signal<User | null>(null);

  protected readonly filteredUsers = computed(() => {
    const search = this.searchTerm().trim().toLocaleLowerCase();
    const roleId = this.roleFilter();
    const status = this.statusFilter();
    return this.usersService.users().filter(user => {
      const matchesSearch = !search || user.fullName.toLocaleLowerCase().includes(search) || user.email.toLocaleLowerCase().includes(search);
      const matchesRole = roleId === 'all' || user.roles.some(role => role.id === roleId);
      const matchesStatus = status === 'all' || (status === 'active' ? user.isActive : !user.isActive);
      return matchesSearch && matchesRole && matchesStatus;
    });
  });
  protected readonly hasUsers = computed(() => this.usersService.users().length > 0);
  protected readonly totalPages = computed(() => Math.max(1, Math.ceil(this.filteredUsers().length / this.pageSize)));
  protected readonly visibleUsers = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.filteredUsers().slice(start, start + this.pageSize);
  });
  protected readonly firstVisible = computed(() => this.filteredUsers().length ? (this.page() - 1) * this.pageSize + 1 : 0);
  protected readonly lastVisible = computed(() => Math.min(this.page() * this.pageSize, this.filteredUsers().length));

  protected text(key: AccessCopyKey): string {
    return accessText(this.i18n.language(), key);
  }

  protected roleName(role: Role): string {
    return localizedRoleName(role, this.i18n.language());
  }

  protected formatDate(value: string): string {
    const locale = { en: 'en-US', fa: 'fa-IR', de: 'de-DE', ar: 'ar-SA' }[this.i18n.language()];
    return new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(value));
  }

  protected updateSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
    this.page.set(1);
  }

  protected updateRoleFilter(event: Event): void {
    this.roleFilter.set((event.target as HTMLSelectElement).value);
    this.page.set(1);
  }

  protected updateStatusFilter(event: Event): void {
    this.statusFilter.set((event.target as HTMLSelectElement).value as 'all' | 'active' | 'inactive');
    this.page.set(1);
  }

  protected clearFilters(): void {
    this.searchTerm.set('');
    this.roleFilter.set('all');
    this.statusFilter.set('all');
    this.page.set(1);
  }

  protected goToPage(page: number): void {
    this.page.set(Math.min(Math.max(page, 1), this.totalPages()));
  }

  protected toggleStatus(user: User): void {
    this.usersService.setActive(user.id, !user.isActive);
    this.notifications.success(this.text('userStatusUpdated'));
  }

  protected confirmDelete(): void {
    const user = this.pendingDelete();
    if (!user) {
      return;
    }
    this.usersService.delete(user.id);
    this.pendingDelete.set(null);
    this.detailsUser.set(null);
    this.goToPage(this.page());
    this.notifications.success(this.text('userDeleted'));
  }
}

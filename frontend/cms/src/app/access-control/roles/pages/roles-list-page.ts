import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideLockKeyhole, LucidePencil, LucidePlus, LucideSearch, LucideTrash2 } from '@lucide/angular';
import { AdminLanguageService } from '../../../admin-language.service';
import { accessText, localizedRoleDescription, localizedRoleName } from '../../i18n/access-control.copy';
import type { AccessCopyKey } from '../../i18n/access-control.copy';
import type { Role } from '../../models/access-control.models';
import { HasPermissionDirective } from '../../directives/has-permission.directive';
import { NotificationService } from '../../services/notification.service';
import { RolesService } from '../../services/roles.service';
import { UsersService } from '../../services/users.service';
import { ConfirmDialog } from '../../shared/components/confirm-dialog';

@Component({
  selector: 'app-roles-list-page',
  standalone: true,
  imports: [RouterLink, HasPermissionDirective, ConfirmDialog, LucideLockKeyhole, LucidePencil, LucidePlus, LucideSearch, LucideTrash2],
  templateUrl: './roles-list-page.html',
  styleUrl: './roles-list-page.css'
})
export class RolesListPage {
  protected readonly i18n = inject(AdminLanguageService);
  private readonly rolesService = inject(RolesService);
  private readonly usersService = inject(UsersService);
  private readonly notifications = inject(NotificationService);
  protected readonly searchTerm = signal('');
  protected readonly pendingDelete = signal<Role | null>(null);
  protected readonly roles = computed(() => {
    const search = this.searchTerm().trim().toLocaleLowerCase();
    return this.rolesService.roles().filter(role => !search || role.name.toLocaleLowerCase().includes(search) || this.roleName(role).toLocaleLowerCase().includes(search));
  });

  protected text(key: AccessCopyKey): string {
    return accessText(this.i18n.language(), key);
  }

  protected roleName(role: Role): string {
    return localizedRoleName(role, this.i18n.language());
  }

  protected roleDescription(role: Role): string {
    return localizedRoleDescription(role, this.i18n.language());
  }

  protected assignedUsers(role: Role): number {
    return this.usersService.users().filter(user => user.roles.some(assignedRole => assignedRole.id === role.id)).length;
  }

  protected updateSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
  }

  protected requestDelete(role: Role): void {
    if (role.isSystemRole) {
      this.notifications.error(this.text('systemRoleProtected'));
      return;
    }
    this.pendingDelete.set(role);
  }

  protected confirmDelete(): void {
    const role = this.pendingDelete();
    if (!role) {
      return;
    }
    if (!this.rolesService.delete(role.id)) {
      this.notifications.error(this.text('systemRoleProtected'));
      this.pendingDelete.set(null);
      return;
    }
    this.usersService.removeRoleAssignments(role.id);
    this.pendingDelete.set(null);
    this.notifications.success(this.text('roleDeleted'));
  }
}

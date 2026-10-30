import { Component, computed, input, output } from '@angular/core';
import type { AdminLanguage } from '../../../navigation/admin-menu.config';
import type { Permission } from '../../models/access-control.models';
import { accessText, localizedPermissionLabel } from '../../i18n/access-control.copy';

@Component({
  selector: 'app-permission-module-card',
  standalone: true,
  templateUrl: './permission-module-card.html',
  styleUrl: './permission-module-card.css'
})
export class PermissionModuleCard {
  readonly language = input.required<AdminLanguage>();
  readonly moduleName = input.required<string>();
  readonly moduleLabel = input.required<string>();
  readonly permissions = input.required<Permission[]>();
  readonly selectedIds = input.required<string[]>();
  readonly selectedIdsChange = output<string[]>();

  protected readonly selectedCount = computed(() => this.permissions().filter(permission => this.selectedIds().includes(permission.id)).length);
  protected readonly isAllSelected = computed(() => this.permissions().length > 0 && this.selectedCount() === this.permissions().length);

  protected permissionLabel(permission: Permission): string {
    return localizedPermissionLabel(permission.id, this.language());
  }

  protected selectLabel(): string {
    return this.isAllSelected() ? accessText(this.language(), 'deselectAll') : accessText(this.language(), 'selectAll');
  }

  protected togglePermission(permissionId: string, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    const current = new Set(this.selectedIds());
    if (checked) {
      current.add(permissionId);
    } else {
      current.delete(permissionId);
    }
    this.selectedIdsChange.emit([...current]);
  }

  protected toggleModule(): void {
    const current = new Set(this.selectedIds());
    for (const permission of this.permissions()) {
      if (this.isAllSelected()) {
        current.delete(permission.id);
      } else {
        current.add(permission.id);
      }
    }
    this.selectedIdsChange.emit([...current]);
  }
}

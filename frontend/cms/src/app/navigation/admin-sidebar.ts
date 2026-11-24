import { NgComponentOutlet } from '@angular/common';
import { Component, computed, inject, input, output, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { LucideChevronDown, LucideChevronLeft, type LucideIcon } from '@lucide/angular';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter, map } from 'rxjs';
import { AdminLanguageService } from '../admin-language.service';
import { ADMIN_MENU, type AdminLanguage, type AdminMenuItem } from './admin-menu.config';
import { PermissionService } from '../access-control/services/permission.service';

@Component({
  selector: 'app-admin-sidebar',
  standalone: true,
  imports: [NgComponentOutlet, RouterLink, RouterLinkActive, LucideChevronDown, LucideChevronLeft],
  templateUrl: './admin-sidebar.html',
  styleUrl: './admin-sidebar.css'
})
export class AdminSidebar {
  readonly language = input.required<AdminLanguage>();
  readonly mobileOpen = input(false);
  readonly closeMobile = output<void>();
  readonly collapsedChange = output<boolean>();

  protected readonly menu = computed(() => ADMIN_MENU.flatMap(item => {
    if (item.children?.length) {
      const children = item.children.filter(child => !child.requiredPermission || this.permissions.hasPermission(child.requiredPermission));
      return children.length ? [{ ...item, children }] : [];
    }
    return !item.requiredPermission || this.permissions.hasPermission(item.requiredPermission) ? [item] : [];
  }));
  protected readonly i18n = inject(AdminLanguageService);
  protected readonly iconInputs = { size: 18 };
  protected readonly collapsed = signal(false);
  protected readonly expandedSections = signal(new Map<string, boolean>());

  private readonly router = inject(Router);
  private readonly permissions = inject(PermissionService);
  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map(event => event.urlAfterRedirects)
    ),
    { initialValue: this.router.url }
  );
  protected readonly isRtl = computed(() => this.language() === 'fa' || this.language() === 'ar');
  protected readonly matchOptions = { paths: 'exact' as const, queryParams: 'ignored' as const, matrixParams: 'ignored' as const, fragment: 'ignored' as const };

  protected itemPath(item: AdminMenuItem): string {
    return item.routePath ?? (item.path ? `/${item.path}` : '/');
  }

  protected isParentActive(item: AdminMenuItem): boolean {
    const path = this.currentUrl().split(/[?#]/, 1)[0];
    if (item.id === 'usersPermissions') {
      return path.startsWith('/users') || path.startsWith('/roles');
    }
    return !!item.path && (path === `/${item.path}` || path.startsWith(`/${item.path}/`));
  }

  protected isExpanded(item: AdminMenuItem): boolean {
    return this.expandedSections().get(item.id) ?? this.isParentActive(item);
  }

  protected toggleSection(item: AdminMenuItem): void {
    this.expandedSections.update(current => {
      const next = new Map(current);
      next.set(item.id, !this.isExpanded(item));
      return next;
    });
  }

  protected toggleCollapsed(): void {
    const next = !this.collapsed();
    this.collapsed.set(next);
    this.collapsedChange.emit(next);
  }

  protected dismissMobile(): void {
    this.closeMobile.emit();
  }
}

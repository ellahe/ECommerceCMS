import { Directive, TemplateRef, ViewContainerRef, effect, inject, input } from '@angular/core';
import { PermissionService } from '../services/permission.service';

@Directive({
  selector: '[appHasPermission]',
  standalone: true
})
export class HasPermissionDirective {
  readonly appHasPermission = input.required<string | string[]>();
  private readonly permissions = inject(PermissionService);
  private readonly template = inject(TemplateRef<unknown>);
  private readonly container = inject(ViewContainerRef);
  private viewCreated = false;

  constructor() {
    effect(() => {
      const requirement = this.appHasPermission();
      const allowed = Array.isArray(requirement)
        ? this.permissions.hasAnyPermission(requirement)
        : this.permissions.hasPermission(requirement);

      if (allowed && !this.viewCreated) {
        this.container.createEmbeddedView(this.template);
        this.viewCreated = true;
      } else if (!allowed && this.viewCreated) {
        this.container.clear();
        this.viewCreated = false;
      }
    });
  }
}

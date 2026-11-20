import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { UserFormPage } from '../users/pages/user-form-page';
import { RoleFormPage } from '../roles/pages/role-form-page';

describe('access-control forms', () => {
  beforeEach(() => TestBed.resetTestingModule());

  it('validates password confirmation and supports optional password changes on edit', async () => {
    await TestBed.configureTestingModule({
      imports: [UserFormPage],
      providers: [provideRouter([])]
    }).compileComponents();
    const fixture = TestBed.createComponent(UserFormPage);
    const page = fixture.componentInstance as unknown as {
      form: {
        controls: Record<string, { setValue: (value: unknown) => void; markAsTouched: () => void; hasError: (error: string) => boolean }>;
        hasError: (error: string) => boolean;
      };
      isEditing: boolean;
      passwordEntryVisible: () => boolean;
    };
    fixture.detectChanges();
    page.form.controls['password'].setValue('long-password-1');
    page.form.controls['confirmPassword'].setValue('long-password-2');

    expect(page.isEditing).toBe(false);
    expect(page.passwordEntryVisible()).toBe(true);
    expect(page.form.hasError('passwordsDoNotMatch')).toBe(true);
    page.form.controls['confirmPassword'].setValue('');
    page.form.controls['confirmPassword'].markAsTouched();
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Confirm the password.');
  });

  it('updates role permission counts from global and per-module selection', async () => {
    await TestBed.configureTestingModule({
      imports: [RoleFormPage],
      providers: [provideRouter([])]
    }).compileComponents();
    const fixture = TestBed.createComponent(RoleFormPage);
    const page = fixture.componentInstance as unknown as {
      permissionModules: () => { name: string; permissions: { id: string }[] }[];
      selectedPermissionCount: () => number;
      selectAll: () => void;
      deselectAll: () => void;
      updateModulePermissions: (permissionIds: string[]) => void;
    };
    fixture.detectChanges();

    expect(page.permissionModules()).toHaveLength(17);
    page.selectAll();
    expect(page.selectedPermissionCount()).toBe(62);
    page.deselectAll();
    expect(page.selectedPermissionCount()).toBe(0);
    page.updateModulePermissions(page.permissionModules()[0].permissions.map(permission => permission.id));
    expect(page.selectedPermissionCount()).toBe(page.permissionModules()[0].permissions.length);
  });
});

import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { PermissionService } from './access-control/services/permission.service';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)]
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the admin navigation and English dashboard by default', async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const languageSelect = compiled.querySelector<HTMLSelectElement>('.language-picker select');

    expect(compiled.querySelector('app-admin-sidebar')).toBeTruthy();
    expect(compiled.querySelector('h1')?.textContent).toContain('Dashboard');
    expect(languageSelect?.value).toBe('en');
  });

  it('should activate the matching submenu for the current route', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/orders/pending');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('.menu-group.is-active')).toBeTruthy();
    expect(compiled.querySelector('.submenu-link.active')?.textContent).toContain('Pending Orders');
  });

  it('should switch the admin shell and menu labels to Persian RTL', async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const languageSelect = compiled.querySelector<HTMLSelectElement>('.language-picker select');

    if (!languageSelect) {
      throw new Error('Language selector was not rendered');
    }

    languageSelect.value = 'fa';
    languageSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(compiled.querySelector('.admin-layout')?.getAttribute('dir')).toBe('rtl');
    expect(compiled.querySelector('.top-level-link')?.textContent).toContain('داشبورد');
  });

  it('should collapse the desktop rail and open and close the mobile drawer', async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const collapseButton = compiled.querySelector<HTMLButtonElement>('.collapse-button');
    const mobileMenuButton = compiled.querySelector<HTMLButtonElement>('.mobile-menu-button');

    collapseButton?.click();
    fixture.detectChanges();
    expect(compiled.querySelector('.sidebar')?.classList.contains('is-collapsed')).toBe(true);

    collapseButton?.click();
    mobileMenuButton?.click();
    fixture.detectChanges();
    expect(compiled.querySelector('.sidebar')?.classList.contains('is-mobile-open')).toBe(true);

    compiled.querySelector<HTMLButtonElement>('.drawer-backdrop')?.click();
    fixture.detectChanges();
    expect(compiled.querySelector('.sidebar')?.classList.contains('is-mobile-open')).toBe(false);
  });

  it('should translate the add-product page when the language is changed', async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/products/add-product');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const languageSelect = compiled.querySelector<HTMLSelectElement>('.language-picker select');

    expect(compiled.querySelector('.admin-layout')?.getAttribute('lang')).toBe('en');
    expect(compiled.querySelector('.product-page')?.getAttribute('dir')).toBe('ltr');
    expect(compiled.querySelector('#page-title')?.textContent).toContain('Add new product');
    expect(languageSelect?.disabled).toBe(false);

    if (!languageSelect) {
      throw new Error('Language selector was not rendered');
    }

    languageSelect.value = 'fa';
    languageSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(compiled.querySelector('.admin-layout')?.getAttribute('lang')).toBe('fa');
    expect(compiled.querySelector('.product-page')?.getAttribute('dir')).toBe('rtl');
    expect(compiled.querySelector('#page-title')?.textContent).toContain('افزودن کالای جدید');
    expect(compiled.querySelector('#category option[value="electronics"]')?.textContent).toContain('موبایل');

    languageSelect.value = 'de';
    languageSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(compiled.querySelector('.admin-layout')?.getAttribute('lang')).toBe('de');
    expect(compiled.querySelector('.product-page')?.getAttribute('dir')).toBe('ltr');
    expect(compiled.querySelector('#page-title')?.textContent).toContain('Neues Produkt hinzufügen');
    expect(compiled.querySelector('#category option[value="electronics"]')?.textContent).toContain('Mobilgeräte');
  });

  it('should load user and role management from the existing sidebar routes', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/users');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('h1')?.textContent).toContain('User management');
    expect(compiled.querySelector('.submenu-link.active')?.textContent).toContain('Admin Users');

    await router.navigateByUrl('/roles');
    await fixture.whenStable();
    fixture.detectChanges();
    expect(compiled.querySelector('h1')?.textContent).toContain('Role management');
    expect(compiled.querySelector('.submenu-link.active')?.textContent).toContain('Roles');
  });

  it('should deny direct user-management navigation without the required mock permission', async () => {
    TestBed.inject(PermissionService).setMockUser('user-003');
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/users');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(router.url).toBe('/access-denied');
    expect(compiled.querySelector('h1')?.textContent).toContain('Access denied');
    expect(compiled.querySelector('a[href="/users"]')).toBeNull();
    expect(compiled.querySelector('a[href="/roles"]')).toBeNull();
  });

  it('should update the role permission count when selecting all modules', async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/roles/create');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelectorAll('app-permission-module-card').length).toBe(15);
    expect(compiled.querySelector('.selected-counter strong')?.textContent).toBe('0');
    compiled.querySelector<HTMLButtonElement>('.global-actions button:first-child')?.click();
    fixture.detectChanges();
    expect(compiled.querySelector('.selected-counter strong')?.textContent).toBe('54');

    compiled.querySelector<HTMLButtonElement>('.global-actions button:last-child')?.click();
    fixture.detectChanges();
    expect(compiled.querySelector('.selected-counter strong')?.textContent).toBe('0');
  });
});

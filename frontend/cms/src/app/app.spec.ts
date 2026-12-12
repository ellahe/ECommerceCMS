import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { PermissionService } from './access-control/services/permission.service';
import { ProductsService } from './products/products.service';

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

  it('should render and filter the shared product catalog', async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/products/product-list');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const search = compiled.querySelector<HTMLInputElement>('.search-field input');

    expect(compiled.querySelector('h1')?.textContent).toContain('Product list');
    expect(compiled.querySelectorAll('tbody tr')).toHaveLength(6);
    expect(search).toBeTruthy();
    search!.value = 'NAVA-1001';
    search!.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(compiled.querySelectorAll('tbody tr')).toHaveLength(1);
    expect(compiled.querySelector('tbody')?.textContent).toContain('NAVA-1001');
  });

  it('should update publication status and delete products through the local list actions', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    const productsService = TestBed.inject(ProductsService);
    await router.navigateByUrl('/products/product-list');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const productId = 'product-001';
    const statusSelect = compiled.querySelector<HTMLSelectElement>(`#status-${productId}`);

    expect(statusSelect).toBeTruthy();
    statusSelect!.value = 'draft';
    statusSelect!.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(productsService.getById(productId)?.publicationStatus).toBe('draft');

    compiled.querySelector<HTMLButtonElement>('.cms-danger-action')?.click();
    fixture.detectChanges();
    compiled.querySelector<HTMLButtonElement>('app-confirm-dialog .confirm-button')?.click();
    fixture.detectChanges();
    expect(productsService.getById(productId)).toBeUndefined();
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

    expect(compiled.querySelectorAll('app-permission-module-card').length).toBe(18);
    expect(compiled.querySelector('.selected-counter strong')?.textContent).toBe('0');
    compiled.querySelector<HTMLButtonElement>('.global-actions button:first-child')?.click();
    fixture.detectChanges();
    expect(compiled.querySelector('.selected-counter strong')?.textContent).toBe('66');

    compiled.querySelector<HTMLButtonElement>('.global-actions button:last-child')?.click();
    fixture.detectChanges();
    expect(compiled.querySelector('.selected-counter strong')?.textContent).toBe('0');
  });

  it('should route the Orders submenu to its status-filtered list and create form', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/orders/pending');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('h1')?.textContent).toContain('Orders');
    expect(compiled.querySelector<HTMLSelectElement>('.filter-field select')?.value).toBe('pending');
    expect(compiled.querySelector('.submenu-link.active')?.getAttribute('href')).toBe('/orders/pending');

    await router.navigateByUrl('/orders/create');
    await fixture.whenStable();
    fixture.detectChanges();
    expect(compiled.querySelector('h1')?.textContent).toContain('Create order');
    expect(compiled.querySelectorAll('.line-item')).toHaveLength(1);
  });

  it('should lazy-load Stock Overview from the existing Inventory menu route', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/inventory/stock');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('h1')?.textContent).toContain('Stock overview');
    expect(compiled.querySelector('.submenu-link.active')?.getAttribute('href')).toBe('/inventory/stock');
    expect(compiled.querySelectorAll('.summary-card')).toHaveLength(4);
  });

  it('should load Product Reviews from the Products submenu route', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/products/reviews');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('h1')?.textContent).toContain('Product Reviews');
    expect(compiled.querySelector('.submenu-link.active')?.getAttribute('href')).toBe('/products/reviews');
    expect(compiled.querySelectorAll('tbody tr').length).toBeGreaterThan(0);
  });

  it('should load Shipping Methods from the existing Shipping menu route', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/shipping/methods');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('h1')?.textContent).toContain('Shipping Methods');
    expect(compiled.querySelector('.submenu-link.active')?.getAttribute('href')).toBe('/shipping/methods');
    expect(compiled.querySelectorAll('tbody tr').length).toBeGreaterThan(0);
  });

  it('should open the shipping method create form from a direct URL', async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/shipping/methods/create');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('h1')?.textContent).toContain('Add shipping method');
  });

  it('should deny shipping method management without Shipping.Manage', async () => {
    TestBed.inject(PermissionService).setMockUser('user-006');
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/shipping/methods/create');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(router.url).toBe('/access-denied');
    expect(compiled.querySelector('h1')?.textContent).toContain('Access denied');
  });

  it('should deny direct shipping method list navigation without Shipping.View', async () => {
    TestBed.inject(PermissionService).setMockUser('user-005');
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/shipping/methods');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(router.url).toBe('/access-denied');
    expect(compiled.querySelector('h1')?.textContent).toContain('Access denied');
  });

  it('should load Shipments from the existing Shipping menu route', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/shipping/shipments');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('h1')?.textContent).toContain('Shipments');
    expect(compiled.querySelector('.submenu-link.active')?.getAttribute('href')).toBe('/shipping/shipments');
    expect(compiled.querySelectorAll('tbody tr').length).toBeGreaterThan(0);
  });

  it('should open the shipment create form from a direct URL', async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/shipping/shipments/create');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('h1')?.textContent).toContain('Create shipment');
  });

  it('should deny shipment management without Shipping.Manage', async () => {
    TestBed.inject(PermissionService).setMockUser('user-006');
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/shipping/shipments/create');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(router.url).toBe('/access-denied');
    expect(compiled.querySelector('h1')?.textContent).toContain('Access denied');
  });

  it('should deny direct shipment list navigation without Shipping.View', async () => {
    TestBed.inject(PermissionService).setMockUser('user-005');
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/shipping/shipments');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(router.url).toBe('/access-denied');
    expect(compiled.querySelector('h1')?.textContent).toContain('Access denied');
  });

  it('should load Order Tracking from the existing Shipping menu route', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/shipping/tracking');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('h1')?.textContent).toContain('Order Tracking');
    expect(compiled.querySelector('.submenu-link.active')?.getAttribute('href')).toBe('/shipping/tracking');
    expect(compiled.querySelectorAll('tbody tr').length).toBeGreaterThan(0);
  });

  it('should deny direct order tracking navigation without Shipping.View', async () => {
    TestBed.inject(PermissionService).setMockUser('user-005');
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/shipping/tracking');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(router.url).toBe('/access-denied');
    expect(compiled.querySelector('h1')?.textContent).toContain('Access denied');
  });

  it('should load Pages from the existing Content Management menu route', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/content/pages');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('h1')?.textContent).toContain('Pages');
    expect(compiled.querySelector('.submenu-link.active')?.getAttribute('href')).toBe('/content/pages');
    expect(compiled.querySelectorAll('tbody tr').length).toBeGreaterThan(0);
  });

  it('should open the page create form from a direct URL', async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/content/pages/create');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('h1')?.textContent).toContain('Create page');
  });

  it('should deny page creation without Content.Create', async () => {
    TestBed.inject(PermissionService).setMockUser('user-002');
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/content/pages/create');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(router.url).toBe('/access-denied');
    expect(compiled.querySelector('h1')?.textContent).toContain('Access denied');
  });

  it('should deny direct pages navigation without Content.View', async () => {
    TestBed.inject(PermissionService).setMockUser('user-005');
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/content/pages');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(router.url).toBe('/access-denied');
    expect(compiled.querySelector('h1')?.textContent).toContain('Access denied');
  });

  it('should load Blog & Articles from the existing Content Management menu route', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/content/blog');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('h1')?.textContent).toContain('Blog & Articles');
    expect(compiled.querySelector('.submenu-link.active')?.getAttribute('href')).toBe('/content/blog');
    expect(compiled.querySelectorAll('tbody tr').length).toBeGreaterThan(0);
  });

  it('should open the article create form from a direct URL', async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/content/blog/create');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('h1')?.textContent).toContain('Create article');
  });

  it('should deny article creation without Content.Create', async () => {
    TestBed.inject(PermissionService).setMockUser('user-002');
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/content/blog/create');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(router.url).toBe('/access-denied');
    expect(compiled.querySelector('h1')?.textContent).toContain('Access denied');
  });

  it('should deny direct blog navigation without Content.View', async () => {
    TestBed.inject(PermissionService).setMockUser('user-005');
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/content/blog');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(router.url).toBe('/access-denied');
    expect(compiled.querySelector('h1')?.textContent).toContain('Access denied');
  });

  it('should load Banners & Sliders from the existing Content Management menu route', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/content/banners');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('h1')?.textContent).toContain('Banners & Sliders');
    expect(compiled.querySelector('.submenu-link.active')?.getAttribute('href')).toBe('/content/banners');
    expect(compiled.querySelectorAll('tbody tr').length).toBeGreaterThan(0);
  });

  it('should open the banner create form from a direct URL', async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/content/banners/create');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('h1')?.textContent).toContain('Create banner or slider');
  });

  it('should deny banner creation without Content.Create', async () => {
    TestBed.inject(PermissionService).setMockUser('user-002');
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/content/banners/create');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(router.url).toBe('/access-denied');
    expect(compiled.querySelector('h1')?.textContent).toContain('Access denied');
  });

  it('should deny direct banners navigation without Content.View', async () => {
    TestBed.inject(PermissionService).setMockUser('user-005');
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/content/banners');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(router.url).toBe('/access-denied');
    expect(compiled.querySelector('h1')?.textContent).toContain('Access denied');
  });

  it('should load Website Menus from the existing Content Management menu route', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/content/menus');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('h1')?.textContent).toContain('Website Menus');
    expect(compiled.querySelector('.submenu-link.active')?.getAttribute('href')).toBe('/content/menus');
    expect(compiled.querySelectorAll('tbody tr').length).toBeGreaterThan(0);
  });

  it('should open the menu create form from a direct URL', async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/content/menus/create');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('h1')?.textContent).toContain('Create menu');
  });

  it('should deny menu creation without Content.Create', async () => {
    TestBed.inject(PermissionService).setMockUser('user-002');
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/content/menus/create');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(router.url).toBe('/access-denied');
    expect(compiled.querySelector('h1')?.textContent).toContain('Access denied');
  });

  it('should deny direct menus navigation without Content.View', async () => {
    TestBed.inject(PermissionService).setMockUser('user-005');
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/content/menus');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(router.url).toBe('/access-denied');
    expect(compiled.querySelector('h1')?.textContent).toContain('Access denied');
  });

  it('should lazy-load the reports overview and every report page', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/reports');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Reports & Analytics');
    expect(compiled.querySelector('.submenu-link.active')?.getAttribute('href')).toBe('/reports');

    for (const [url, heading] of [
      ['/reports/sales', 'Sales overview'],
      ['/reports/orders', 'Order report'],
      ['/reports/best-sellers', 'Product report'],
      ['/reports/customers', 'Customer report'],
      ['/reports/inventory', 'Inventory report']
    ]) {
      await router.navigateByUrl(url);
      await fixture.whenStable();
      fixture.detectChanges();
      expect(compiled.querySelector('h1')?.textContent).toContain(heading);
    }
  });

  it('should deny reports navigation without Reports.View', async () => {
    TestBed.inject(PermissionService).setMockUser('user-005');
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/reports/sales');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(router.url).toBe('/access-denied');
    expect(compiled.querySelector('h1')?.textContent).toContain('Access denied');
    expect(compiled.querySelector('a[href="/reports"]')).toBeNull();
  });
});

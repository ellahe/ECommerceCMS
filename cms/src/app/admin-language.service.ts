import { computed, Injectable, signal } from '@angular/core';
import type { AdminLanguage } from './navigation/admin-menu.config';

type ShellCopyKey =
  | 'navigation'
  | 'home'
  | 'englishOption'
  | 'persianOption'
  | 'germanOption'
  | 'adminKicker'
  | 'brandSubtitle'
  | 'storeName'
  | 'workspaceSubtitle'
  | 'storeManagement'
  | 'administrator'
  | 'administratorRole'
  | 'online'
  | 'language'
  | 'mobileMenu'
  | 'closeNavigation'
  | 'collapseSidebar'
  | 'expandSidebar'
  | 'login'
  | 'close'
  | 'accountKicker'
  | 'loginTitle'
  | 'loginDescription'
  | 'email'
  | 'emailPlaceholder'
  | 'password'
  | 'passwordPlaceholder'
  | 'submitLogin'
  | 'loginNotConnected'
  | 'dashboardEyebrow'
  | 'dashboardDescription'
  | 'totalOrders'
  | 'netSales'
  | 'activeProducts'
  | 'customers'
  | 'noData';

const shellCopy: Record<AdminLanguage, Record<ShellCopyKey, string>> = {
  en: {
    navigation: 'Main navigation',
    home: 'CMS dashboard',
    englishOption: 'English',
    persianOption: 'Persian',
    germanOption: 'German',
    adminKicker: 'COMMERCE / CMS',
    brandSubtitle: 'COMMERCE CONTROL',
    storeName: 'Merchant Studio',
    workspaceSubtitle: 'Commerce workspace',
    storeManagement: 'STORE MANAGEMENT',
    administrator: 'Alex Morgan',
    administratorRole: 'Store administrator',
    online: 'Online',
    language: 'Language',
    mobileMenu: 'Open navigation',
    closeNavigation: 'Close navigation',
    collapseSidebar: 'Collapse sidebar',
    expandSidebar: 'Expand sidebar',
    login: 'Account',
    close: 'Close',
    accountKicker: 'CMS / ACCOUNT',
    loginTitle: 'Sign in to your account',
    loginDescription: 'Enter your account details.',
    email: 'Email',
    emailPlaceholder: 'name@example.com',
    password: 'Password',
    passwordPlaceholder: 'Enter your password',
    submitLogin: 'Sign in',
    loginNotConnected: 'Sign-in will be connected to a service in a later step.',
    dashboardEyebrow: 'STORE OVERVIEW',
    dashboardDescription: 'A clear view of your store at a glance.',
    totalOrders: 'Total orders',
    netSales: 'Net sales',
    activeProducts: 'Active products',
    customers: 'Customers',
    noData: 'No data connected'
  },
  fa: {
    navigation: 'ناوبری اصلی',
    home: 'داشبورد CMS',
    englishOption: 'انگلیسی',
    persianOption: 'فارسی',
    germanOption: 'آلمانی',
    adminKicker: 'فروشگاه / مدیریت',
    brandSubtitle: 'مدیریت فروشگاه',
    storeName: 'مرکز مدیریت فروشگاه',
    workspaceSubtitle: 'فضای مدیریت فروشگاه',
    storeManagement: 'مدیریت فروشگاه',
    administrator: 'مدیر فروشگاه',
    administratorRole: 'مدیر سامانه',
    online: 'برخط',
    language: 'زبان',
    mobileMenu: 'باز کردن ناوبری',
    closeNavigation: 'بستن ناوبری',
    collapseSidebar: 'جمع کردن نوار کناری',
    expandSidebar: 'باز کردن نوار کناری',
    login: 'حساب کاربری',
    close: 'بستن',
    accountKicker: 'CMS / حساب',
    loginTitle: 'ورود به حساب',
    loginDescription: 'اطلاعات حساب خود را وارد کنید.',
    email: 'ایمیل',
    emailPlaceholder: 'name@example.com',
    password: 'گذرواژه',
    passwordPlaceholder: 'گذرواژه را وارد کنید',
    submitLogin: 'ورود',
    loginNotConnected: 'اتصال ورود به سرویس در مرحلهٔ بعد اضافه می‌شود.',
    dashboardEyebrow: 'نمای کلی فروشگاه',
    dashboardDescription: 'نمایی روشن از وضعیت فروشگاه شما.',
    totalOrders: 'مجموع سفارش‌ها',
    netSales: 'فروش خالص',
    activeProducts: 'محصولات فعال',
    customers: 'مشتریان',
    noData: 'داده‌ای متصل نیست'
  },
  de: {
    navigation: 'Hauptnavigation',
    home: 'CMS-Dashboard',
    englishOption: 'Englisch',
    persianOption: 'Persisch',
    germanOption: 'Deutsch',
    adminKicker: 'SHOP / CMS',
    brandSubtitle: 'SHOP-VERWALTUNG',
    storeName: 'Shop-Verwaltung',
    workspaceSubtitle: 'Commerce-Arbeitsbereich',
    storeManagement: 'SHOP-VERWALTUNG',
    administrator: 'Alex Morgan',
    administratorRole: 'Shop-Administrator',
    online: 'Online',
    language: 'Sprache',
    mobileMenu: 'Navigation öffnen',
    closeNavigation: 'Navigation schließen',
    collapseSidebar: 'Seitenleiste einklappen',
    expandSidebar: 'Seitenleiste ausklappen',
    login: 'Konto',
    close: 'Schließen',
    accountKicker: 'CMS / KONTO',
    loginTitle: 'Bei Ihrem Konto anmelden',
    loginDescription: 'Geben Sie Ihre Kontodaten ein.',
    email: 'E-Mail',
    emailPlaceholder: 'name@example.com',
    password: 'Passwort',
    passwordPlaceholder: 'Passwort eingeben',
    submitLogin: 'Anmelden',
    loginNotConnected: 'Die Anmeldung wird in einem späteren Schritt verbunden.',
    dashboardEyebrow: 'SHOP-ÜBERSICHT',
    dashboardDescription: 'Alle wichtigen Kennzahlen Ihres Shops auf einen Blick.',
    totalOrders: 'Bestellungen gesamt',
    netSales: 'Nettoumsatz',
    activeProducts: 'Aktive Produkte',
    customers: 'Kunden',
    noData: 'Keine Daten verbunden'
  }
};

@Injectable({ providedIn: 'root' })
export class AdminLanguageService {
  readonly language = signal<AdminLanguage>('en');
  readonly direction = computed(() => this.language() === 'fa' ? 'rtl' : 'ltr');

  text(key: ShellCopyKey): string {
    return shellCopy[this.language()][key];
  }

  setLanguage(event: Event): void {
    this.language.set((event.target as HTMLSelectElement).value as AdminLanguage);
  }
}

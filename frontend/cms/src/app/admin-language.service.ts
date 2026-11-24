import { computed, Injectable, signal } from '@angular/core';
import type { AdminLanguage } from './navigation/admin-menu.config';

type ShellCopyKey =
  | 'navigation'
  | 'home'
  | 'englishOption'
  | 'persianOption'
  | 'germanOption'
  | 'arabicOption'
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
  | 'customers';

const shellCopy: Record<AdminLanguage, Record<ShellCopyKey, string>> = {
  en: {
    navigation: 'Main navigation',
    home: 'CMS dashboard',
    englishOption: 'English',
    persianOption: 'Persian',
    germanOption: 'German',
    arabicOption: 'Arabic',
    adminKicker: 'COMMERCE / CMS',
    brandSubtitle: 'COMMERCE CONTROL',
    storeName: 'Simple Studio',
    workspaceSubtitle: 'Commerce workspace',
    storeManagement: 'STORE MANAGEMENT',
    administrator: 'Manager',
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
    customers: 'Customers'
  },
  fa: {
    navigation: 'ناوبری اصلی',
    home: 'داشبورد CMS',
    englishOption: 'انگلیسی',
    persianOption: 'فارسی',
    germanOption: 'آلمانی',
    arabicOption: 'عربية',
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
    customers: 'مشتریان'
  },
  de: {
    navigation: 'Hauptnavigation',
    home: 'CMS-Dashboard',
    englishOption: 'Englisch',
    persianOption: 'Persisch',
    germanOption: 'Deutsch',
    arabicOption: 'Arabisch',
    adminKicker: 'SHOP / CMS',
    brandSubtitle: 'SHOP-VERWALTUNG',
    storeName: 'Shop-Verwaltung',
    workspaceSubtitle: 'Commerce-Arbeitsbereich',
    storeManagement: 'SHOP-VERWALTUNG',
    administrator: 'Manager',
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
    customers: 'Kunden'
  },
  ar: {
    navigation: 'التنقل الرئيسي',
    home: 'لوحة التحكم في النظام',
    englishOption: 'الإنجليزية',
    persianOption: 'الفارسية',
    germanOption: 'الألمانية',
    arabicOption: 'العربية',
    adminKicker: 'التجارة / النظام',
    brandSubtitle: 'إدارة التجارة',
    storeName: 'إدارة المتجر',
    workspaceSubtitle: 'مساحة العمل التجارية',
    storeManagement: 'إدارة المتجر',
    administrator: 'المدير',
    administratorRole: 'مسؤول المتجر',
    online: 'متصل',
    language: 'اللغة',
    mobileMenu: 'فتح التنقل',
    closeNavigation: 'إغلاق التنقل',
    collapseSidebar: 'طي الشريط الجانبي',
    expandSidebar: 'فتح الشريط الجانبي',
    login: 'الحساب',
    close: 'إغلاق',
    accountKicker: 'النظام / الحساب',
    loginTitle: 'تسجيل الدخول إلى حسابك',
    loginDescription: 'أدخل تفاصيل حسابك.',
    email: 'البريد الإلكتروني',
    emailPlaceholder: 'name@example.com',
    password: 'كلمة المرور',
    passwordPlaceholder: 'أدخل كلمة المرور',
    submitLogin: 'تسجيل الدخول',
    loginNotConnected: 'سيتم ربط تسجيل الدخول بخدمة في خطوة لاحقة.',
    dashboardEyebrow: 'نظرة عامة على المتجر',
    dashboardDescription: 'نظرة واضحة على متجرك في لمحة.',
    totalOrders: 'إجمالي الطلبات',
    netSales: 'صافي المبيعات',
    activeProducts: 'المنتجات النشطة',
    customers: 'العملاء'
  }
};

@Injectable({ providedIn: 'root' })
export class AdminLanguageService {
  readonly language = signal<AdminLanguage>('en');
  readonly direction = computed(() => this.language() === 'fa' || this.language() === 'ar' ? 'rtl' : 'ltr');

  text(key: ShellCopyKey): string {
    return shellCopy[this.language()][key];
  }

  setLanguage(event: Event): void {
    this.language.set((event.target as HTMLSelectElement).value as AdminLanguage);
  }
}

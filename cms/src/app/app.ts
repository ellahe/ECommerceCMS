import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LucideCircleUserRound, LucideMenu } from '@lucide/angular';
import { AdminLanguageService } from './admin-language.service';
import { AdminSidebar } from './navigation/admin-sidebar';
import { ToastHost } from './access-control/shared/components/toast-host';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, AdminSidebar, ToastHost, LucideCircleUserRound, LucideMenu],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly i18n = inject(AdminLanguageService);
  protected readonly mobileMenuOpen = signal(false);
  protected readonly sidebarCollapsed = signal(false);
  protected readonly loginOpen = signal(false);
  protected readonly loginMessage = signal('');

  protected changeLanguage(event: Event): void {
    this.i18n.setLanguage(event);
    this.loginMessage.set('');
  }

  protected toggleMobileMenu(): void {
    this.mobileMenuOpen.update(open => !open);
  }

  protected closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }

  protected setSidebarCollapsed(collapsed: boolean): void {
    this.sidebarCollapsed.set(collapsed);
  }

  protected openLogin(): void {
    this.loginMessage.set('');
    this.loginOpen.set(true);
  }

  protected closeLogin(): void {
    this.loginOpen.set(false);
  }

  protected submitLogin(event: Event): void {
    event.preventDefault();
    this.loginMessage.set(this.i18n.text('loginNotConnected'));
  }
}

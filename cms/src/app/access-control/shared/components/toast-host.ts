import { Component, inject } from '@angular/core';
import { LucideCheck, LucideTriangleAlert, LucideX } from '@lucide/angular';
import { AdminLanguageService } from '../../../admin-language.service';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-toast-host',
  standalone: true,
  imports: [LucideCheck, LucideTriangleAlert, LucideX],
  templateUrl: './toast-host.html',
  styleUrl: './toast-host.css'
})
export class ToastHost {
  protected readonly notifications = inject(NotificationService);
  protected readonly i18n = inject(AdminLanguageService);
}

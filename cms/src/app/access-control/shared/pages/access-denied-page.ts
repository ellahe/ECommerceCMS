import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideShieldX } from '@lucide/angular';
import { AdminLanguageService } from '../../../admin-language.service';
import { accessText } from '../../i18n/access-control.copy';

@Component({
  selector: 'app-access-denied-page',
  standalone: true,
  imports: [RouterLink, LucideShieldX],
  templateUrl: './access-denied-page.html',
  styleUrl: './access-denied-page.css'
})
export class AccessDeniedPage {
  protected readonly i18n = inject(AdminLanguageService);
  protected readonly text = accessText;
}

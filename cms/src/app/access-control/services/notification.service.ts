import { Injectable, signal } from '@angular/core';

export type NotificationKind = 'success' | 'error' | 'info';

export interface NotificationMessage {
  id: number;
  kind: NotificationKind;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private nextId = 0;
  readonly current = signal<NotificationMessage | null>(null);

  success(message: string): void {
    this.show('success', message);
  }

  error(message: string): void {
    this.show('error', message);
  }

  info(message: string): void {
    this.show('info', message);
  }

  dismiss(): void {
    this.current.set(null);
  }

  private show(kind: NotificationKind, message: string): void {
    this.current.set({ id: ++this.nextId, kind, message });
  }
}

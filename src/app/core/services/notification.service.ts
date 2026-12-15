import { Injectable, signal } from '@angular/core';

export interface AppNotification {
  id: number;
  title: string;
  message: string;
  read: boolean;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly notificationsSignal = signal<AppNotification[]>([]);

  readonly notifications = this.notificationsSignal.asReadonly();

  push(title: string, message: string): void {
    this.notificationsSignal.update((items) => [
      {
        id: Date.now(),
        title,
        message,
        read: false,
      },
      ...items,
    ]);
  }

  markAllAsRead(): void {
    this.notificationsSignal.update((items) => items.map((item) => ({ ...item, read: true })));
  }
}

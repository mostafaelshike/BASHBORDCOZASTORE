import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type NotificationType = 'success' | 'error' | 'info' | 'warning';

export interface AppNotification {
  id: number;
  type: NotificationType;
  title: string;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private notificationsSubject = new BehaviorSubject<AppNotification[]>([]);
  notifications$ = this.notificationsSubject.asObservable();

  private nextId = 1;

  show(type: NotificationType, title: string, message: string): void {
    const notification: AppNotification = { id: this.nextId++, type, title, message };
    const current = this.notificationsSubject.value;
    this.notificationsSubject.next([notification, ...current]);

    setTimeout(() => this.remove(notification.id), 4000);
  }

  success(title: string, message: string): void {
    this.show('success', title, message);
  }

  error(title: string, message: string): void {
    this.show('error', title, message);
  }

  info(title: string, message: string): void {
    this.show('info', title, message);
  }

  warning(title: string, message: string): void {
    this.show('warning', title, message);
  }

  remove(id: number): void {
    this.notificationsSubject.next(this.notificationsSubject.value.filter(item => item.id !== id));
  }

  clear(): void {
    this.notificationsSubject.next([]);
  }
}

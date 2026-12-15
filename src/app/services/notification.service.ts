import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type NotificationType = 'success' | 'error' | 'info' | 'warning';

export interface AppNotification {
  id: number;
  type: NotificationType;
  title: string;
  message: string;
  duration: number;
  leaving?: boolean;
  paused?: boolean;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private notificationsSubject = new BehaviorSubject<AppNotification[]>([]);
  notifications$ = this.notificationsSubject.asObservable();

  private nextId = 1;
  private readonly timers = new Map<number, {
    timeoutId?: ReturnType<typeof setTimeout>;
    remaining: number;
    startedAt: number;
  }>();
  private readonly maxVisible = 5;

  show(type: NotificationType, title: string, message: string, duration = 4500): void {
    const id = this.nextId++;
    const notification: AppNotification = { id, type, title, message, duration };
    const current = this.notificationsSubject.value.slice(0, this.maxVisible - 1);
    this.notificationsSubject.next([notification, ...current]);
    this.startTimer(id, duration);
  }

  success(title: string, message: string, duration = 4200): void {
    this.show('success', title, message, duration);
  }

  error(title: string, message: string, duration = 5500): void {
    this.show('error', title, message, duration);
  }

  info(title: string, message: string, duration = 4200): void {
    this.show('info', title, message, duration);
  }

  warning(title: string, message: string, duration = 4800): void {
    this.show('warning', title, message, duration);
  }

  pause(id: number): void {
    const timer = this.timers.get(id);
    if (!timer || !timer.timeoutId) return;

    clearTimeout(timer.timeoutId);
    timer.timeoutId = undefined;
    timer.remaining = Math.max(0, timer.remaining - (Date.now() - timer.startedAt));

    this.notificationsSubject.next(
      this.notificationsSubject.value.map(item =>
        item.id === id ? { ...item, paused: true } : item
      )
    );
  }

  resume(id: number): void {
    const timer = this.timers.get(id);
    if (!timer || timer.timeoutId) return;

    this.notificationsSubject.next(
      this.notificationsSubject.value.map(item =>
        item.id === id ? { ...item, paused: false } : item
      )
    );
    this.startTimer(id, Math.max(400, timer.remaining));
  }

  remove(id: number): void {
    const existing = this.notificationsSubject.value.find(item => item.id === id);
    if (!existing || existing.leaving) return;

    const timer = this.timers.get(id);
    if (timer?.timeoutId) {
      clearTimeout(timer.timeoutId);
    }
    this.timers.delete(id);

    this.notificationsSubject.next(
      this.notificationsSubject.value.map(item =>
        item.id === id ? { ...item, leaving: true } : item
      )
    );

    setTimeout(() => {
      this.notificationsSubject.next(
        this.notificationsSubject.value.filter(item => item.id !== id)
      );
    }, 200);
  }

  clear(): void {
    this.timers.forEach(timer => {
      if (timer.timeoutId) clearTimeout(timer.timeoutId);
    });
    this.timers.clear();
    this.notificationsSubject.next([]);
  }

  private startTimer(id: number, duration: number): void {
    const timeoutId = setTimeout(() => this.remove(id), duration);
    this.timers.set(id, {
      timeoutId,
      remaining: duration,
      startedAt: Date.now()
    });
  }
}

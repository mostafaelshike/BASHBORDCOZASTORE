import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AppNotification, NotificationService, NotificationType } from '../../../services/notification.service';

@Component({
  selector: 'app-notification-center',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="notification-stack" *ngIf="notifications.length" role="region" aria-label="Notifications">
      <article
        *ngFor="let item of notifications; trackBy: trackById"
        class="notification-item"
        [ngClass]="[item.type, item.leaving ? 'is-leaving' : '', item.paused ? 'is-paused' : '']"
        [attr.aria-live]="item.type === 'error' ? 'assertive' : 'polite'"
        (mouseenter)="service.pause(item.id)"
        (mouseleave)="service.resume(item.id)">
        <span class="notification-icon" aria-hidden="true">
          <i class="bi" [ngClass]="iconFor(item.type)"></i>
        </span>
        <div class="notification-content">
          <div class="notification-head">
            <strong>{{ item.title }}</strong>
            <span class="notification-type-tag">{{ labelFor(item.type) }}</span>
          </div>
          <p>{{ item.message }}</p>
        </div>
        <button
          type="button"
          class="close-btn"
          aria-label="Dismiss notification"
          (click)="service.remove(item.id)">
          <i class="bi bi-x-lg" aria-hidden="true"></i>
        </button>
        <span
          class="notification-progress"
          [style.animation-duration]="item.duration + 'ms'"
          aria-hidden="true"></span>
      </article>
    </div>
  `,
  styles: [
    `:host {
      position: fixed;
      top: 18px;
      right: 18px;
      z-index: 2800;
      display: block;
      width: min(400px, calc(100vw - 28px));
      pointer-events: none;
    }`,
    `.notification-stack {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }`,
    `.notification-item {
      position: relative;
      display: flex;
      align-items: flex-start;
      gap: 12px;
      overflow: hidden;
      padding: 14px 14px 16px;
      border: 1px solid var(--border-subtle, #e6ede8);
      border-inline-start: 3.5px solid var(--n-color);
      border-radius: 14px;
      background: rgba(255, 255, 255, 0.98);
      color: var(--ink-800, #1d3429);
      box-shadow: 0 14px 36px rgba(15, 36, 26, 0.14), 0 2px 6px rgba(15, 36, 26, 0.05);
      backdrop-filter: blur(12px);
      pointer-events: auto;
      animation: toast-in 0.24s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      transition: transform 0.2s ease, opacity 0.2s ease, box-shadow 0.2s ease;
    }`,
    `.notification-item:hover {
      box-shadow: 0 18px 42px rgba(15, 36, 26, 0.18);
    }`,
    `.notification-item.is-leaving {
      animation: toast-out 0.2s cubic-bezier(0.4, 0, 1, 1) forwards;
    }`,
    `.notification-item.is-paused .notification-progress {
      animation-play-state: paused;
    }`,
    `.notification-item.success { --n-color: #087d59; --n-tint: #eaf6ef; }`,
    `.notification-item.error { --n-color: #c45149; --n-tint: #fff1f0; }`,
    `.notification-item.info { --n-color: #23769f; --n-tint: #edf8ff; }`,
    `.notification-item.warning { --n-color: #b77819; --n-tint: #fff8e9; }`,
    `.notification-icon {
      width: 36px;
      height: 36px;
      display: grid;
      flex: 0 0 auto;
      place-items: center;
      border-radius: 11px;
      background: var(--n-tint);
      color: var(--n-color);
      font-size: 1rem;
    }`,
    `.notification-content { min-width: 0; flex: 1; padding-top: 1px; }`,
    `.notification-head { display: flex; align-items: center; gap: 8px; }`,
    `.notification-content strong {
      color: var(--ink-900, #142b21);
      font-size: 0.84rem;
      font-weight: 750;
      line-height: 1.3;
    }`,
    `.notification-type-tag {
      padding: 1px 7px;
      border-radius: 999px;
      background: var(--n-tint);
      color: var(--n-color);
      font-size: 0.62rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }`,
    `.notification-content p {
      margin: 4px 0 0;
      color: var(--ink-500, #64736a);
      font-size: 0.77rem;
      line-height: 1.5;
      overflow-wrap: anywhere;
    }`,
    `.close-btn {
      width: 28px;
      height: 28px;
      display: grid;
      flex: 0 0 auto;
      place-items: center;
      margin: -2px -2px 0 0;
      border: 0;
      border-radius: 8px;
      background: transparent;
      color: var(--ink-300, #99a79f);
      font-size: 0.72rem;
      cursor: pointer;
      transition: background 0.16s ease, color 0.16s ease;
    }`,
    `.close-btn:hover { background: var(--bg-muted, #eff4f0); color: var(--ink-900, #142b21); }`,
    `.close-btn:focus-visible { outline: 3px solid rgba(8, 125, 89, 0.22); outline-offset: 1px; }`,
    `.notification-progress {
      position: absolute;
      right: 0;
      bottom: 0;
      left: 0;
      height: 2.5px;
      background: var(--n-color);
      transform-origin: left;
      animation: toast-countdown linear forwards;
      opacity: 0.6;
    }`,
    `@keyframes toast-in {
      from { opacity: 0; transform: translateX(18px) scale(0.97); }
      to { opacity: 1; transform: translateX(0) scale(1); }
    }`,
    `@keyframes toast-out {
      from { opacity: 1; transform: translateX(0) scale(1); }
      to { opacity: 0; transform: translateX(22px) scale(0.96); }
    }`,
    `@keyframes toast-countdown {
      from { transform: scaleX(1); }
      to { transform: scaleX(0); }
    }`,
    `@media (max-width: 520px) {
      :host { top: 12px; right: 12px; left: 12px; width: auto; }
      .notification-item { padding: 12px 12px 14px; }
    }`,
    `@media (prefers-reduced-motion: reduce) {
      .notification-item, .notification-item.is-leaving, .notification-progress { animation: none !important; }
    }`
  ]
})
export class NotificationCenterComponent {
  notifications: AppNotification[] = [];

  constructor(public service: NotificationService) {
    this.service.notifications$.subscribe(items => this.notifications = items);
  }

  trackById(_: number, item: AppNotification): number {
    return item.id;
  }

  iconFor(type: NotificationType): string {
    const icons: Record<NotificationType, string> = {
      success: 'bi-check-circle-fill',
      error: 'bi-x-octagon-fill',
      info: 'bi-info-circle-fill',
      warning: 'bi-exclamation-triangle-fill'
    };
    return icons[type];
  }

  labelFor(type: NotificationType): string {
    const labels: Record<NotificationType, string> = {
      success: 'Success',
      error: 'Error',
      info: 'Info',
      warning: 'Notice'
    };
    return labels[type];
  }
}

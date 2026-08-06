import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../../services/notification.service';

@Component({
  selector: 'app-notification-center',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="notification-stack" *ngIf="notifications.length">
      <div *ngFor="let item of notifications" class="notification-item" [ngClass]="item.type">
        <div class="notification-content">
          <strong>{{ item.title }}</strong>
          <div>{{ item.message }}</div>
        </div>
        <button type="button" class="close-btn" (click)="service.remove(item.id)">×</button>
      </div>
    </div>
  `,
  styles: [
    `:host { position: fixed; top: 1rem; right: 1rem; z-index: 2000; display: block; }`,
    `.notification-stack { display: flex; flex-direction: column; gap: 0.75rem; min-width: 280px; }`,
    `.notification-item { display: flex; justify-content: space-between; align-items: flex-start; gap: 0.75rem; padding: 0.9rem 1rem; border-radius: 14px; color: white; box-shadow: 0 16px 35px rgba(0,0,0,0.25); backdrop-filter: blur(12px); border: 1px solid rgba(255,255,255,0.18); }`,
    `.notification-item.success { background: linear-gradient(135deg, rgba(34,197,94,0.9), rgba(21,128,61,0.95)); }`,
    `.notification-item.error { background: linear-gradient(135deg, rgba(248,113,113,0.95), rgba(220,38,38,0.95)); }`,
    `.notification-item.info { background: linear-gradient(135deg, rgba(59,130,246,0.95), rgba(37,99,235,0.95)); }`,
    `.notification-item.warning { background: linear-gradient(135deg, rgba(245,158,11,0.95), rgba(180,83,9,0.95)); }`,
    `.close-btn { background: transparent; border: 0; color: white; font-size: 1rem; cursor: pointer; }`
  ]
})
export class NotificationCenterComponent {
  notifications: any[] = [];

  constructor(public service: NotificationService) {
    this.service.notifications$.subscribe(items => this.notifications = items);
  }
}

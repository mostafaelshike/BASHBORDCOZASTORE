import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type ShimmerVariant =
  | 'stats'
  | 'cards'
  | 'table'
  | 'users'
  | 'chart-line'
  | 'chart-donut'
  | 'activity'
  | 'form'
  | 'page';

@Component({
  selector: 'app-loading-shimmer',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="shimmer-container" [ngClass]="variant" role="status" aria-busy="true" aria-label="Loading content">
      <!-- KPI Stat Cards Skeleton -->
      <div *ngIf="variant === 'stats'" class="stats-grid" [style.--stat-cols]="count">
        <div class="stat-skeleton" *ngFor="let _ of items(count)">
          <span class="sk-box sk-icon"></span>
          <div class="sk-stack">
            <span class="sk-line w-60"></span>
            <span class="sk-line sk-lg w-45"></span>
            <span class="sk-line sk-sm w-75"></span>
          </div>
        </div>
      </div>

      <!-- Product Cards Skeleton -->
      <div *ngIf="variant === 'cards'" class="card-grid">
        <div class="product-skeleton" *ngFor="let _ of items(count)">
          <div class="sk-image"></div>
          <div class="sk-card-body">
            <div class="sk-between">
              <span class="sk-line sk-md w-65"></span>
              <span class="sk-line sk-md w-20"></span>
            </div>
            <span class="sk-line w-90"></span>
            <span class="sk-line w-70"></span>
            <div class="sk-pills">
              <span class="sk-pill"></span>
              <span class="sk-pill"></span>
            </div>
            <div class="sk-actions">
              <span class="sk-btn-wide"></span>
              <span class="sk-btn-sq"></span>
            </div>
          </div>
        </div>
      </div>

      <!-- Table Skeleton -->
      <div *ngIf="variant === 'table'" class="table-skeleton">
        <div class="sk-table-head">
          <span class="sk-line w-45"></span>
          <span class="sk-line w-40"></span>
          <span class="sk-line w-35"></span>
          <span class="sk-line w-40"></span>
        </div>
        <div class="sk-table-row" *ngFor="let _ of items(rows)">
          <div class="sk-person">
            <span class="sk-thumb"></span>
            <div class="sk-stack">
              <span class="sk-line w-75"></span>
              <span class="sk-line sk-sm w-50"></span>
            </div>
          </div>
          <span class="sk-line w-65"></span>
          <span class="sk-pill"></span>
          <span class="sk-line w-55"></span>
        </div>
      </div>

      <!-- Users Profile Cards Skeleton -->
      <div *ngIf="variant === 'users'" class="card-grid">
        <div class="user-skeleton" *ngFor="let _ of items(count)">
          <div class="sk-between">
            <span class="sk-avatar"></span>
            <span class="sk-pill"></span>
          </div>
          <div class="sk-stack sk-mt">
            <span class="sk-line sk-md w-65"></span>
            <span class="sk-line w-85"></span>
          </div>
          <div class="sk-user-footer">
            <span class="sk-line sk-sm w-35"></span>
            <span class="sk-line sk-sm w-30"></span>
          </div>
        </div>
      </div>

      <!-- Line Chart Skeleton -->
      <div *ngIf="variant === 'chart-line'" class="chart-skeleton">
        <div class="chart-bars">
          <span *ngFor="let h of [36, 58, 44, 78, 62, 86, 68]" [style.height.%]="h"></span>
        </div>
        <div class="chart-x-axis">
          <span class="sk-line sk-sm w-15" *ngFor="let _ of items(6)"></span>
        </div>
      </div>

      <!-- Donut Chart Skeleton -->
      <div *ngIf="variant === 'chart-donut'" class="donut-skeleton-wrap">
        <div class="donut-ring"></div>
        <div class="donut-legend">
          <span class="sk-line w-30"></span>
          <span class="sk-line w-30"></span>
        </div>
      </div>

      <!-- Activity Timeline Skeleton -->
      <div *ngIf="variant === 'activity'" class="activity-skeleton">
        <div class="activity-row" *ngFor="let _ of items(rows)">
          <span class="sk-dot"></span>
          <div class="sk-stack">
            <div class="sk-between">
              <span class="sk-line w-50"></span>
              <span class="sk-line sk-sm w-25"></span>
            </div>
            <span class="sk-line sk-sm w-75"></span>
          </div>
        </div>
      </div>

      <!-- Form Skeleton -->
      <div *ngIf="variant === 'form'" class="form-skeleton">
        <div class="sk-form-grid">
          <div class="sk-field" *ngFor="let _ of items(4)">
            <span class="sk-line sk-sm w-30"></span>
            <span class="sk-input"></span>
          </div>
        </div>
        <div class="sk-field sk-mt">
          <span class="sk-line sk-sm w-25"></span>
          <span class="sk-textarea"></span>
        </div>
        <div class="sk-pills sk-mt">
          <span class="sk-pill" *ngFor="let _ of items(5)"></span>
        </div>
      </div>

      <!-- Page-level Skeleton -->
      <div *ngIf="variant === 'page'" class="page-skeleton">
        <div class="sk-page-head">
          <span class="sk-line sk-sm w-15"></span>
          <span class="sk-line sk-xl w-35"></span>
          <span class="sk-line w-45"></span>
        </div>
        <div class="stats-grid">
          <div class="stat-skeleton" *ngFor="let _ of items(3)">
            <span class="sk-box sk-icon"></span>
            <div class="sk-stack">
              <span class="sk-line w-60"></span>
              <span class="sk-line sk-lg w-45"></span>
            </div>
          </div>
        </div>
        <div class="table-skeleton">
          <div class="sk-table-row" *ngFor="let _ of items(4)">
            <span class="sk-line w-80"></span>
            <span class="sk-line w-65"></span>
            <span class="sk-pill"></span>
            <span class="sk-line w-55"></span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `.shimmer-container { width: 100%; }`,
    `.sk-line, .sk-box, .sk-image, .sk-avatar, .sk-thumb, .sk-pill, .sk-btn-wide, .sk-btn-sq, .sk-input, .sk-textarea, .sk-dot, .chart-bars span {
      display: block;
      background: linear-gradient(90deg, #e9f0eb 0%, #f6fbf8 48%, #e9f0eb 100%);
      background-size: 220% 100%;
      animation: cz-shimmer 1.35s ease-in-out infinite;
    }`,
    `.sk-line { height: 11px; border-radius: 999px; }`,
    `.sk-line.sk-sm { height: 9px; }`,
    `.sk-line.sk-md { height: 14px; }`,
    `.sk-line.sk-lg { height: 22px; border-radius: 8px; }`,
    `.sk-line.sk-xl { height: 28px; border-radius: 10px; }`,
    `.w-15 { width: 15%; } .w-20 { width: 20%; } .w-25 { width: 25%; } .w-30 { width: 30%; } .w-35 { width: 35%; }
     .w-40 { width: 40%; } .w-45 { width: 45%; } .w-50 { width: 50%; } .w-55 { width: 55%; } .w-60 { width: 60%; }
     .w-65 { width: 65%; } .w-70 { width: 70%; } .w-75 { width: 75%; } .w-80 { width: 80%; } .w-85 { width: 85%; } .w-90 { width: 90%; }`,
    `.sk-stack { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 8px; }`,
    `.sk-between { display: flex; align-items: center; justify-content: space-between; gap: 10px; }`,
    `.sk-mt { margin-top: 16px; }`,
    `.stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; }`,
    `.stat-skeleton {
      display: flex; align-items: center; gap: 14px; padding: 18px 20px;
      border: 1px solid var(--border-subtle, #e6ede8); border-radius: 16px; background: #fff;
    }`,
    `.sk-icon { width: 46px; height: 46px; flex: 0 0 auto; border-radius: 13px; }`,
    `.card-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; }`,
    `.product-skeleton {
      overflow: hidden; border: 1px solid var(--border-subtle, #e6ede8); border-radius: 16px; background: #fff;
    }`,
    `.sk-image { width: 100%; height: 195px; border-radius: 0; }`,
    `.sk-card-body { display: flex; flex-direction: column; gap: 10px; padding: 16px; }`,
    `.sk-pills { display: flex; gap: 8px; padding-top: 4px; }`,
    `.sk-pill { width: 68px; height: 24px; border-radius: 999px; }`,
    `.sk-actions { display: flex; gap: 8px; padding-top: 8px; border-top: 1px solid #f0f4f1; }`,
    `.sk-btn-wide { flex: 1; height: 36px; border-radius: 9px; }`,
    `.sk-btn-sq { width: 38px; height: 36px; border-radius: 9px; }`,
    `.table-skeleton {
      overflow: hidden; border: 1px solid var(--border-subtle, #e6ede8); border-radius: 14px; background: #fff;
    }`,
    `.sk-table-head, .sk-table-row {
      display: grid; grid-template-columns: 1.5fr 1fr 0.8fr 0.8fr; gap: 14px; align-items: center; padding: 14px 18px;
    }`,
    `.sk-table-head { background: var(--bg-subtle, #f8fbf9); border-bottom: 1px solid var(--border-subtle, #e6ede8); }`,
    `.sk-table-row { border-bottom: 1px solid #f0f4f1; }`,
    `.sk-table-row:last-child { border-bottom: 0; }`,
    `.sk-person { display: flex; align-items: center; gap: 12px; }`,
    `.sk-thumb { width: 40px; height: 40px; flex: 0 0 auto; border-radius: 10px; }`,
    `.user-skeleton {
      padding: 18px; border: 1px solid var(--border-subtle, #e6ede8); border-radius: 16px; background: #fff;
    }`,
    `.sk-avatar { width: 48px; height: 48px; border-radius: 14px; }`,
    `.sk-user-footer {
      display: flex; justify-content: space-between; margin-top: 16px; padding-top: 12px; border-top: 1px solid #f0f4f1;
    }`,
    `.chart-skeleton { height: 100%; min-height: 260px; display: flex; flex-direction: column; justify-content: flex-end; gap: 14px; padding: 8px 4px; }`,
    `.chart-bars { height: 210px; display: flex; align-items: flex-end; justify-content: space-around; gap: 12px; border-bottom: 1px solid #e6ede8; padding: 0 10px; }`,
    `.chart-bars span { flex: 1; max-width: 38px; border-radius: 8px 8px 0 0; }`,
    `.chart-x-axis { display: flex; justify-content: space-around; gap: 8px; }`,
    `.donut-skeleton-wrap { min-height: 250px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 20px; }`,
    `.donut-ring {
      width: 152px; height: 152px; border-radius: 50%;
      border: 22px solid #e9f0eb; border-top-color: #d6ebe0;
      animation: cz-spin 1.4s linear infinite;
    }`,
    `.donut-legend { width: 100%; display: flex; justify-content: center; gap: 18px; }`,
    `.activity-skeleton { display: flex; flex-direction: column; gap: 18px; }`,
    `.activity-row { display: flex; align-items: flex-start; gap: 12px; padding-bottom: 16px; border-bottom: 1px solid #f0f4f1; }`,
    `.activity-row:last-child { border-bottom: 0; padding-bottom: 0; }`,
    `.sk-dot { width: 12px; height: 12px; flex: 0 0 auto; border-radius: 50%; margin-top: 2px; }`,
    `.form-skeleton { padding: 22px; border: 1px solid var(--border-subtle, #e6ede8); border-radius: 16px; background: #fff; }`,
    `.sk-form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }`,
    `.sk-field { display: flex; flex-direction: column; gap: 8px; }`,
    `.sk-input { height: 42px; border-radius: 9px; }`,
    `.sk-textarea { height: 96px; border-radius: 9px; }`,
    `.page-skeleton { display: flex; flex-direction: column; gap: 20px; }`,
    `.sk-page-head { display: flex; flex-direction: column; gap: 10px; }`,
    `@media (max-width: 1050px) { .card-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }`,
    `@media (max-width: 640px) {
      .card-grid, .sk-form-grid { grid-template-columns: 1fr; }
      .sk-table-head, .sk-table-row { grid-template-columns: 1.4fr 0.8fr; }
      .sk-table-head span:nth-child(n+3), .sk-table-row > :nth-child(n+3) { display: none; }
    }`,
    `@media (prefers-reduced-motion: reduce) {
      .sk-line, .sk-box, .sk-image, .sk-avatar, .sk-thumb, .sk-pill, .sk-btn-wide, .sk-btn-sq, .sk-input, .sk-textarea, .sk-dot, .chart-bars span, .donut-ring {
        animation: none !important;
      }
    }`
  ]
})
export class LoadingShimmerComponent {
  @Input() variant: ShimmerVariant = 'cards';
  @Input() count = 4;
  @Input() rows = 5;

  items(n: number): number[] {
    return Array.from({ length: Math.max(1, n) }, (_, i) => i);
  }
}

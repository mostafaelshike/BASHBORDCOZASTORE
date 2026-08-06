import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-loading-shimmer',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="shimmer-container" [ngClass]="variant">
      <div *ngIf="variant === 'cards'" class="card-grid">
        <div class="skeleton-card" *ngFor="let _ of [].constructor(count)">
          <div class="skeleton-line wide"></div>
          <div class="skeleton-line"></div>
          <div class="skeleton-line short"></div>
        </div>
      </div>

      <div *ngIf="variant === 'table'" class="table-shell">
        <div class="skeleton-row" *ngFor="let _ of [].constructor(rows)">
          <span class="skeleton-line wide"></span>
          <span class="skeleton-line"></span>
          <span class="skeleton-line short"></span>
        </div>
      </div>
    </div>
  `,
  styles: [
    '.shimmer-container { width: 100%; }',
    '.card-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; }',
    '.skeleton-card, .table-shell { background: rgba(255,255,255,0.04); border: 1px solid rgba(148,163,184,0.13); border-radius: 18px; padding: 1rem; }',
    '.table-shell { display: flex; flex-direction: column; gap: 0.8rem; }',
    '.skeleton-row { display: grid; grid-template-columns: 1.3fr 1fr 0.7fr; gap: 0.8rem; align-items: center; }',
    '.skeleton-line { height: 12px; border-radius: 999px; background: linear-gradient(90deg, rgba(255,255,255,0.06) 25%, rgba(255,255,255,0.14) 50%, rgba(255,255,255,0.06) 75%); background-size: 200% 100%; animation: shimmer 1.2s infinite linear; }',
    '.skeleton-line.wide { width: 85%; }',
    '.skeleton-line.short { width: 45%; }',
    '@keyframes shimmer { from { background-position: 200% 0; } to { background-position: -200% 0; } }'
  ]
})
export class LoadingShimmerComponent {
  @Input() variant: 'cards' | 'table' = 'cards';
  @Input() count = 4;
  @Input() rows = 5;
}

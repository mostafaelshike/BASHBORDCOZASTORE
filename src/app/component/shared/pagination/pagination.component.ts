import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule],
  template: `
    <nav class="cz-pagination" [attr.dir]="dir" [attr.aria-label]="ariaLabel">
      <div class="cz-pagination-summary">
        <span class="cz-pagination-badge">
          <ng-container *ngIf="dir === 'rtl'; else ltrSummary">
            صفحة <strong>{{ pageIndex + 1 }}</strong>
            <ng-container *ngIf="totalPages !== null"> من {{ totalPages }}</ng-container>
          </ng-container>
          <ng-template #ltrSummary>
            Page <strong>{{ pageIndex + 1 }}</strong>
            <ng-container *ngIf="totalPages !== null"> of {{ totalPages }}</ng-container>
          </ng-template>
        </span>
        <span class="cz-pagination-count" *ngIf="itemCount > 0">
          <ng-container *ngIf="dir === 'rtl'; else ltrCount">
            عرض {{ startItem }}–{{ endItem }}
            <ng-container *ngIf="totalItems !== null"> من {{ totalItems }}</ng-container>
          </ng-container>
          <ng-template #ltrCount>
            Showing {{ startItem }}–{{ endItem }}
            <ng-container *ngIf="totalItems !== null"> of {{ totalItems }}</ng-container>
          </ng-template>
        </span>
      </div>

      <div class="cz-pagination-controls">
        <label class="cz-page-size" *ngIf="showPageSize">
          <span>{{ dir === 'rtl' ? 'لكل صفحة' : 'Rows' }}</span>
          <select
            [value]="pageSize"
            [disabled]="loading"
            [attr.aria-label]="dir === 'rtl' ? 'عدد العناصر في الصفحة' : 'Items per page'"
            (change)="onPageSizeSelect($event)">
            <option *ngFor="let size of pageSizeOptions" [value]="size">{{ size }}</option>
          </select>
        </label>

        <div class="cz-page-nav">
          <button
            type="button"
            class="cz-page-btn"
            [disabled]="pageIndex === 0 || loading"
            (click)="previousPage.emit()">
            <i class="bi" [ngClass]="dir === 'rtl' ? 'bi-chevron-right' : 'bi-chevron-left'" aria-hidden="true"></i>
            <span>{{ dir === 'rtl' ? 'السابق' : 'Previous' }}</span>
          </button>

          <ng-container *ngIf="visiblePages.length">
            <button
              *ngFor="let page of visiblePages"
              type="button"
              class="cz-page-num"
              [class.active]="page === pageIndex"
              [disabled]="loading"
              [attr.aria-current]="page === pageIndex ? 'page' : null"
              (click)="pageChange.emit(page)">
              {{ page + 1 }}
            </button>
          </ng-container>

          <span class="cz-page-pill" *ngIf="!visiblePages.length">
            {{ pageIndex + 1 }}
          </span>

          <button
            type="button"
            class="cz-page-btn"
            [disabled]="!canGoNext || loading"
            (click)="nextPage.emit()">
            <span>{{ dir === 'rtl' ? 'التالي' : 'Next' }}</span>
            <i class="bi" [ngClass]="dir === 'rtl' ? 'bi-chevron-left' : 'bi-chevron-right'" aria-hidden="true"></i>
          </button>
        </div>
      </div>
    </nav>
  `,
  styles: [
    `:host { display: block; }`,
    `.cz-pagination {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px 18px;
      padding: 14px 22px;
      border-top: 1px solid var(--border-subtle, #e6ede8);
      background: var(--bg-surface, #ffffff);
      color: var(--ink-500, #64736a);
      font-size: 0.78rem;
    }`,
    `.cz-pagination-summary {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
    }`,
    `.cz-pagination-badge {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 4px 10px;
      border-radius: 999px;
      background: var(--success-bg, #eaf6ef);
      color: var(--brand-700, #066747);
      font-size: 0.74rem;
      font-weight: 600;
    }`,
    `.cz-pagination-badge strong { font-weight: 800; }`,
    `.cz-pagination-count { color: var(--ink-400, #7a8981); font-size: 0.76rem; }`,
    `.cz-pagination-controls {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
    }`,
    `.cz-page-size {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      color: var(--ink-400, #7a8981);
      font-size: 0.75rem;
      font-weight: 600;
    }`,
    `.cz-page-size select {
      min-height: 34px;
      padding: 0 10px;
      border: 1px solid var(--border-default, #dce7df);
      border-radius: 9px;
      background: var(--bg-subtle, #f8fbf9);
      color: var(--ink-800, #1d3429);
      font: inherit;
      font-weight: 700;
      cursor: pointer;
      outline: 0;
      transition: border-color 0.16s ease, box-shadow 0.16s ease;
    }`,
    `.cz-page-size select:focus {
      border-color: var(--brand-500, #10b981);
      box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.14);
    }`,
    `.cz-page-nav {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }`,
    `.cz-page-btn, .cz-page-num {
      min-height: 35px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      border: 1px solid var(--border-default, #dce7df);
      border-radius: 9px;
      background: var(--bg-surface, #ffffff);
      color: var(--ink-700, #2b4437);
      font: inherit;
      font-size: 0.76rem;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.16s ease;
    }`,
    `.cz-page-btn { padding: 0 12px; }`,
    `.cz-page-num { min-width: 35px; padding: 0 8px; }`,
    `.cz-page-btn:hover:not(:disabled), .cz-page-num:hover:not(:disabled) {
      border-color: var(--brand-400, #34d399);
      background: var(--brand-50, #f0fdf4);
      color: var(--brand-600, #087d59);
    }`,
    `.cz-page-num.active {
      border-color: var(--brand-600, #087d59);
      background: var(--brand-600, #087d59);
      color: #ffffff;
      box-shadow: 0 4px 10px rgba(8, 125, 89, 0.2);
    }`,
    `.cz-page-btn:disabled, .cz-page-num:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }`,
    `.cz-page-btn:focus-visible, .cz-page-num:focus-visible {
      outline: 3px solid rgba(8, 125, 89, 0.22);
      outline-offset: 2px;
    }`,
    `.cz-page-pill {
      min-width: 35px;
      height: 35px;
      display: inline-grid;
      place-items: center;
      padding: 0 10px;
      border-radius: 9px;
      background: var(--brand-600, #087d59);
      color: #ffffff;
      font-weight: 800;
    }`,
    `@media (max-width: 640px) {
      .cz-pagination { flex-direction: column; align-items: stretch; padding: 14px 16px; }
      .cz-pagination-summary, .cz-pagination-controls { justify-content: space-between; }
    }`
  ]
})
export class PaginationComponent {
  @Input() pageIndex = 0;
  @Input() pageSize = 12;
  @Input() pageSizeOptions = [6, 12, 24, 50];
  @Input() itemCount = 0;
  @Input() totalItems: number | null = null;
  @Input() hasNextPage = false;
  @Input() loading = false;
  @Input() showPageSize = true;
  @Input() dir: 'ltr' | 'rtl' = 'ltr';
  @Input() ariaLabel = 'Pagination';

  @Output() previousPage = new EventEmitter<void>();
  @Output() nextPage = new EventEmitter<void>();
  @Output() pageChange = new EventEmitter<number>();
  @Output() pageSizeChange = new EventEmitter<number>();

  get totalPages(): number | null {
    if (this.totalItems === null) return null;
    return Math.max(1, Math.ceil(this.totalItems / this.pageSize));
  }

  get canGoNext(): boolean {
    if (this.totalPages !== null) {
      return this.pageIndex + 1 < this.totalPages;
    }
    return this.hasNextPage;
  }

  get startItem(): number {
    if (this.itemCount === 0) return 0;
    return this.pageIndex * this.pageSize + 1;
  }

  get endItem(): number {
    if (this.itemCount === 0) return 0;
    return this.pageIndex * this.pageSize + this.itemCount;
  }

  get visiblePages(): number[] {
    const total = this.totalPages;
    if (total === null || total <= 1) return [];
    const maxButtons = 5;
    let start = Math.max(0, this.pageIndex - Math.floor(maxButtons / 2));
    const end = Math.min(total, start + maxButtons);
    if (end - start < maxButtons) {
      start = Math.max(0, end - maxButtons);
    }
    return Array.from({ length: end - start }, (_, i) => start + i);
  }

  onPageSizeSelect(event: Event): void {
    const size = Number((event.target as HTMLSelectElement).value);
    if (size > 0 && size !== this.pageSize) {
      this.pageSizeChange.emit(size);
    }
  }
}

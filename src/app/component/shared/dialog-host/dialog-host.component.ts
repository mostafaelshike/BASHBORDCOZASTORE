import { Component, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogConfig, DialogService, DialogVariant } from '../../../services/dialog.service';

@Component({
  selector: 'app-dialog-host',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="dialog-backdrop" *ngIf="dialog" (click)="closeDialog()"></div>
    <div class="dialog-shell" *ngIf="dialog" (click)="closeDialog()">
      <section
        class="dialog-card"
        [ngClass]="variantClass"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        aria-describedby="dialog-description"
        (click)="$event.stopPropagation()">
        <div class="dialog-top">
          <div class="dialog-icon" aria-hidden="true">
            <i class="bi" [ngClass]="iconFor(dialog)"></i>
          </div>
          <button type="button" class="dialog-close" aria-label="Close dialog" (click)="closeDialog()">
            <i class="bi bi-x-lg"></i>
          </button>
        </div>
        <h2 class="dialog-title" id="dialog-title">{{ dialog.title }}</h2>
        <p class="dialog-message" id="dialog-description">{{ dialog.message }}</p>
        <div class="dialog-actions">
          <button *ngIf="dialog.type === 'confirm'" type="button" class="dialog-button dialog-cancel" (click)="cancel()">
            {{ dialog.cancelText || 'Cancel' }}
          </button>
          <button type="button" class="dialog-button dialog-confirm" (click)="confirm()" autofocus>
            {{ dialog.confirmText || 'Okay' }}
          </button>
        </div>
      </section>
    </div>
  `,
  styles: [
    ':host { display: contents; }',
    `.dialog-backdrop {
      position: fixed;
      inset: 0;
      z-index: 3000;
      background: rgba(12, 27, 21, 0.52);
      backdrop-filter: blur(7px);
      animation: dialog-fade-in 0.18s ease-out;
    }`,
    `.dialog-shell {
      position: fixed;
      inset: 0;
      z-index: 3001;
      display: grid;
      place-items: center;
      padding: 1rem;
    }`,
    `.dialog-card {
      width: min(100%, 430px);
      padding: 24px 26px 26px;
      border: 1px solid var(--border-subtle, #e6ede8);
      border-radius: 20px;
      background: #ffffff;
      color: var(--ink-800, #1d3429);
      box-shadow: 0 28px 80px rgba(12, 30, 22, 0.24);
      animation: dialog-rise-in 0.22s cubic-bezier(0.22, 1, 0.36, 1);
    }`,
    `.dialog-card.variant-danger { --d-accent: #c45149; --d-accent-hover: #a73e37; --d-tint: #fff1f0; --d-border: #f3d9d7; --d-shadow: rgba(196, 81, 73, 0.22); }`,
    `.dialog-card.variant-primary { --d-accent: #087d59; --d-accent-hover: #066747; --d-tint: #eaf6ef; --d-border: #cde8d7; --d-shadow: rgba(8, 125, 89, 0.22); }`,
    `.dialog-card.variant-warning { --d-accent: #b77819; --d-accent-hover: #966111; --d-tint: #fff8e9; --d-border: #f6e5bb; --d-shadow: rgba(183, 120, 25, 0.22); }`,
    `.dialog-card.variant-info { --d-accent: #23769f; --d-accent-hover: #1b5e80; --d-tint: #edf8ff; --d-border: #d5eaf7; --d-shadow: rgba(35, 118, 159, 0.22); }`,
    `.dialog-top { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 16px; }`,
    `.dialog-icon {
      width: 50px;
      height: 50px;
      display: grid;
      place-items: center;
      border: 1px solid var(--d-border);
      border-radius: 15px;
      background: var(--d-tint);
      color: var(--d-accent);
      font-size: 1.3rem;
    }`,
    `.dialog-close {
      width: 34px;
      height: 34px;
      display: grid;
      place-items: center;
      border: 1px solid var(--border-subtle, #e6ede8);
      border-radius: 10px;
      background: var(--bg-subtle, #f8fbf9);
      color: var(--ink-400, #7a8981);
      font-size: 0.78rem;
      cursor: pointer;
      transition: background 0.16s ease, color 0.16s ease;
    }`,
    `.dialog-close:hover { background: var(--bg-muted, #eff4f0); color: var(--ink-900, #142b21); }`,
    `.dialog-title {
      margin: 0 0 8px;
      color: var(--ink-900, #142b21);
      font-family: var(--font-display, inherit);
      font-size: 1.15rem;
      font-weight: 800;
      letter-spacing: -0.02em;
    }`,
    `.dialog-message {
      margin: 0 0 24px;
      color: var(--ink-500, #64736a);
      font-size: 0.88rem;
      line-height: 1.6;
    }`,
    `.dialog-actions { display: flex; justify-content: flex-end; gap: 10px; }`,
    `.dialog-button {
      min-width: 104px;
      min-height: 42px;
      padding: 0 16px;
      border: 1px solid transparent;
      border-radius: 11px;
      font: inherit;
      font-size: 0.82rem;
      font-weight: 700;
      cursor: pointer;
      transition: background 0.16s ease, border-color 0.16s ease, transform 0.16s ease, box-shadow 0.16s ease;
    }`,
    `.dialog-button:focus-visible, .dialog-close:focus-visible { outline: 3px solid rgba(8, 125, 89, 0.22); outline-offset: 2px; }`,
    `.dialog-cancel { border-color: var(--border-default, #dce7df); background: #fff; color: var(--ink-600, #465d50); }`,
    `.dialog-cancel:hover { background: var(--bg-subtle, #f8fbf9); border-color: var(--border-strong, #c2d7ca); }`,
    `.dialog-confirm { background: var(--d-accent); color: #fff; box-shadow: 0 6px 16px var(--d-shadow); }`,
    `.dialog-confirm:hover { background: var(--d-accent-hover); transform: translateY(-1px); }`,
    `@keyframes dialog-fade-in { from { opacity: 0; } to { opacity: 1; } }`,
    `@keyframes dialog-rise-in { from { opacity: 0; transform: translateY(10px) scale(0.985); } to { opacity: 1; transform: translateY(0) scale(1); } }`,
    `@media (max-width: 480px) {
      .dialog-shell { align-items: end; padding: 0; }
      .dialog-card { width: 100%; padding: 22px 20px max(22px, env(safe-area-inset-bottom)); border-radius: 20px 20px 0 0; }
      .dialog-actions { flex-direction: column-reverse; }
      .dialog-button { width: 100%; }
    }`,
    `@media (prefers-reduced-motion: reduce) { .dialog-backdrop, .dialog-card, .dialog-button { animation: none; transition: none; } }`
  ]
})
export class DialogHostComponent {
  dialog: DialogConfig | null = null;

  constructor(private dialogService: DialogService) {
    this.dialogService.dialog$.subscribe((state) => this.dialog = state);
  }

  get variantClass(): string {
    const variant: DialogVariant = this.dialog?.variant || (this.dialog?.type === 'alert' ? 'info' : 'danger');
    return `variant-${variant}`;
  }

  iconFor(dialog: DialogConfig): string {
    if (dialog.variant === 'primary') return 'bi-check2-circle';
    if (dialog.variant === 'warning') return 'bi-exclamation-triangle';
    if (dialog.variant === 'info' || dialog.type === 'alert') return 'bi-info-circle';
    return 'bi-exclamation-octagon';
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.dialog) {
      this.closeDialog();
    }
  }

  closeDialog(): void {
    this.dialogService.close();
  }

  cancel(): void {
    this.dialogService.resolve(false);
  }

  confirm(): void {
    this.dialogService.resolve(this.dialog?.type === 'alert' ? undefined : true);
  }
}

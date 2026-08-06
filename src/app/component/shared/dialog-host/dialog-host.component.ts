import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogService } from '../../../services/dialog.service';

@Component({
  selector: 'app-dialog-host',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="dialog-backdrop" *ngIf="dialog" (click)="closeDialog()"></div>
    <div class="dialog-shell" *ngIf="dialog">
      <div class="dialog-card" (click)="$event.stopPropagation()">
        <div class="dialog-icon" aria-hidden="true">
          <i class="bi" [ngClass]="dialog.type === 'confirm' ? 'bi-question-circle-fill' : 'bi-info-circle-fill'"></i>
        </div>
        <h4 class="dialog-title">{{ dialog.title }}</h4>
        <p class="dialog-message">{{ dialog.message }}</p>
        <div class="dialog-actions">
          <button *ngIf="dialog.type === 'confirm'" type="button" class="btn btn-outline-secondary" (click)="cancel()">
            {{ dialog.cancelText || 'Cancel' }}
          </button>
          <button type="button" class="btn btn-primary" (click)="confirm()">
            {{ dialog.confirmText || 'Okay' }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [
    ':host { display: contents; }',
    '.dialog-backdrop { position: fixed; inset: 0; background: rgba(2, 8, 23, 0.58); backdrop-filter: blur(6px); z-index: 3000; }',
    '.dialog-shell { position: fixed; inset: 0; display: grid; place-items: center; z-index: 3001; padding: 1rem; }',
    '.dialog-card { width: min(100%, 430px); border-radius: 22px; padding: 1.4rem; background: linear-gradient(145deg, rgba(15,23,42,0.98), rgba(30,41,59,0.96)); color: #f8fafc; box-shadow: 0 28px 70px rgba(15,23,42,0.35); border: 1px solid rgba(148,163,184,0.2); }',
    '.dialog-icon { width: 52px; height: 52px; display: grid; place-items: center; border-radius: 16px; background: rgba(59,130,246,0.2); color: #60a5fa; font-size: 1.45rem; margin-bottom: 0.9rem; }',
    '.dialog-title { margin: 0 0 0.4rem; font-size: 1.1rem; font-weight: 700; }',
    '.dialog-message { margin: 0 0 1rem; color: #cbd5e1; line-height: 1.6; }',
    '.dialog-actions { display: flex; justify-content: flex-end; gap: 0.65rem; }',
    '.dialog-actions .btn { min-width: 96px; border-radius: 999px; }'
  ]
})
export class DialogHostComponent {
  dialog: any = null;

  constructor(private dialogService: DialogService) {
    this.dialogService.dialog$.subscribe((state) => this.dialog = state);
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

import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export type DialogType = 'confirm' | 'alert';
export type DialogVariant = 'danger' | 'primary' | 'warning' | 'info';

export interface DialogConfig {
  type: DialogType;
  variant?: DialogVariant;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  resolve?: (value: boolean | void) => void;
}

@Injectable({ providedIn: 'root' })
export class DialogService {
  private dialogSubject = new BehaviorSubject<DialogConfig | null>(null);
  readonly dialog$: Observable<DialogConfig | null> = this.dialogSubject.asObservable();

  confirm(
    title: string,
    message: string,
    confirmText = 'Yes',
    cancelText = 'Cancel',
    variant: DialogVariant = 'danger'
  ): Promise<boolean> {
    return this.open({ type: 'confirm', variant, title, message, confirmText, cancelText });
  }

  alert(
    title: string,
    message: string,
    confirmText = 'Okay',
    variant: DialogVariant = 'info'
  ): Promise<void> {
    return this.open({ type: 'alert', variant, title, message, confirmText });
  }

  private open(config: DialogConfig): Promise<any> {
    return new Promise((resolve) => {
      this.dialogSubject.next({ ...config, resolve });
    });
  }

  close(): void {
    this.resolve(false);
  }

  resolve(result: boolean | void): void {
    const current = this.dialogSubject.value;
    current?.resolve?.(result);
    this.dialogSubject.next(null);
  }
}

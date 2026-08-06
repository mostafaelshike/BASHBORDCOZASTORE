import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export type DialogType = 'confirm' | 'alert';

export interface DialogConfig {
  type: DialogType;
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

  confirm(title: string, message: string, confirmText = 'Yes', cancelText = 'Cancel'): Promise<boolean> {
    return this.open({ type: 'confirm', title, message, confirmText, cancelText });
  }

  alert(title: string, message: string, confirmText = 'Okay'): Promise<void> {
    return this.open({ type: 'alert', title, message, confirmText });
  }

  private open(config: DialogConfig): Promise<any> {
    return new Promise((resolve) => {
      this.dialogSubject.next({ ...config, resolve });
    });
  }

  close(): void {
    this.dialogSubject.next(null);
  }

  resolve(result: boolean | void): void {
    const current = this.dialogSubject.value;
    current?.resolve?.(result);
    this.dialogSubject.next(null);
  }
}

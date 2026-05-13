import { Injectable, signal } from '@angular/core';

export type ToastType = 'error' | 'success' | 'warning' | 'info';

export interface Toast {
  id:       number;
  message:  string;
  type:     ToastType;
  duration: number;
}

@Injectable({ providedIn: 'root' })
export class ToastService {

  private counter = 0;
  readonly toasts = signal<Toast[]>([]);

  error(message: string, duration = 5000): void   { this.push(message, 'error',   duration); }
  success(message: string, duration = 4000): void { this.push(message, 'success', duration); }
  warning(message: string, duration = 4500): void { this.push(message, 'warning', duration); }
  info(message: string, duration = 4000): void    { this.push(message, 'info',    duration); }

  dismiss(id: number): void {
    this.toasts.update(list => list.filter(t => t.id !== id));
  }

  private push(message: string, type: ToastType, duration: number): void {
    const id = ++this.counter;
    this.toasts.update(list => [...list, { id, message, type, duration }]);
    setTimeout(() => this.dismiss(id), duration);
  }
}

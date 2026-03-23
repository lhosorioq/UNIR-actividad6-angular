import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-alert',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './alert.component.html',
  styleUrl: './alert.component.scss'
})
export class AlertComponent {
  @Input() message = '';
  @Input() type: 'success' | 'danger' | 'warning' | 'info' = 'info';
  @Input() dismissible = true;
  @Output() closed = new EventEmitter<void>();

  get iconClass(): string {
    const iconByType: Record<string, string> = {
      success: 'bi bi-check-circle-fill',
      danger: 'bi bi-exclamation-triangle-fill',
      warning: 'bi bi-exclamation-circle-fill',
      info: 'bi bi-info-circle-fill'
    };
    return iconByType[this.type] ?? iconByType['info'];
  }

  close(): void {
    this.closed.emit();
  }
}

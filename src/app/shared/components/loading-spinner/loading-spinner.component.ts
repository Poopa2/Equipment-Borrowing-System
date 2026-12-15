import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  template: `
    <div class="loading-state" role="status" aria-live="polite">
      <span class="loading-spinner" aria-hidden="true"></span>
      <span>{{ label }}</span>
    </div>
  `,
  styles: [
    `
      .loading-state {
        align-items: center;
        background: #ffffff;
        border: 1px solid var(--color-line-soft);
        border-radius: var(--radius-card);
        box-shadow: var(--shadow-card);
        color: var(--color-muted);
        display: inline-flex;
        gap: 10px;
        padding: 14px 16px;
      }

      .loading-spinner {
        animation: spin 0.8s linear infinite;
        border: 3px solid var(--color-brand-100);
        border-radius: 999px;
        border-top-color: var(--color-brand-600);
        height: 20px;
        width: 20px;
      }

      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }
    `,
  ],
})
export class LoadingSpinnerComponent {
  @Input() label = 'กำลังโหลดข้อมูล';
}

import { Component, Input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [MatIconModule],
  template: `
    <section class="empty-state">
      <mat-icon aria-hidden="true">{{ icon }}</mat-icon>
      <h2>{{ title }}</h2>
      <p>{{ message }}</p>
      <ng-content />
    </section>
  `,
  styles: [
    `
      .empty-state {
        align-items: center;
        background: #ffffff;
        border: 1px solid var(--color-line-soft);
        border-radius: var(--radius-card);
        box-shadow: var(--shadow-card);
        color: var(--color-muted);
        display: grid;
        gap: 8px;
        justify-items: center;
        padding: 32px 20px;
        text-align: center;
      }

      .empty-state mat-icon {
        color: var(--color-brand-600);
        font-size: 40px;
        height: 40px;
        width: 40px;
      }

      .empty-state h2 {
        color: var(--color-text);
        font-size: 18px;
        margin: 0;
      }

      .empty-state p {
        margin: 0;
      }
    `,
  ],
})
export class EmptyStateComponent {
  @Input() title = 'ไม่พบข้อมูล';
  @Input() message = 'ยังไม่มีข้อมูลสำหรับรายการนี้';
  @Input() icon = 'inbox';
}

import { Component, Input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

export interface TimelineItem {
  title: string;
  description?: string;
  date?: string;
  tone?: 'success' | 'pending' | 'danger' | 'info' | 'neutral';
  icon?: string;
}

@Component({
  selector: 'app-timeline',
  standalone: true,
  imports: [MatIconModule],
  template: `
    <ol class="timeline">
      @for (item of items; track item.title + item.date) {
        <li class="timeline-item" [class]="item.tone || 'neutral'">
          <span class="timeline-marker">
            <mat-icon aria-hidden="true">{{ item.icon || 'check' }}</mat-icon>
          </span>
          <div>
            <strong>{{ item.title }}</strong>
            @if (item.description) {
              <p>{{ item.description }}</p>
            }
            @if (item.date) {
              <time>{{ item.date }}</time>
            }
          </div>
        </li>
      }
    </ol>
  `,
  styles: [
    `
      .timeline {
        display: grid;
        gap: 0;
        list-style: none;
        margin: 0;
        padding: 0;
      }

      .timeline-item {
        display: grid;
        gap: 12px;
        grid-template-columns: 32px 1fr;
        min-height: 68px;
        position: relative;
      }

      .timeline-item::before {
        background: var(--color-line);
        content: '';
        left: 15px;
        position: absolute;
        top: 32px;
        bottom: 0;
        width: 2px;
      }

      .timeline-item:last-child::before {
        display: none;
      }

      .timeline-marker {
        align-items: center;
        background: var(--color-brand-600);
        border-radius: 999px;
        color: #ffffff;
        display: inline-flex;
        height: 32px;
        justify-content: center;
        width: 32px;
        z-index: 1;
      }

      .timeline-marker mat-icon {
        font-size: 18px;
        height: 18px;
        width: 18px;
      }

      .timeline-item.success .timeline-marker {
        background: var(--color-success);
      }

      .timeline-item.pending .timeline-marker {
        background: var(--color-warning);
      }

      .timeline-item.danger .timeline-marker {
        background: var(--color-danger);
      }

      .timeline-item.info .timeline-marker {
        background: var(--color-cyan);
      }

      .timeline-item strong {
        color: var(--color-text);
        display: block;
      }

      .timeline-item p,
      .timeline-item time {
        color: var(--color-muted);
        display: block;
        margin: 2px 0 0;
      }
    `,
  ],
})
export class TimelineComponent {
  @Input() items: TimelineItem[] = [];
}

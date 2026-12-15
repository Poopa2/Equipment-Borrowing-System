import { Component, Input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [MatIconModule],
  template: `
    <article class="metric-card">
      <span class="metric-icon" [class]="tone">
        <mat-icon aria-hidden="true">{{ icon }}</mat-icon>
      </span>
      <div>
        <span class="metric-label">{{ label }}</span>
        <strong class="metric-value">{{ value }}</strong>
        <span class="metric-note">{{ note }}</span>
      </div>
    </article>
  `,
})
export class StatCardComponent {
  @Input() label = '';
  @Input() value: string | number | null = 0;
  @Input() note = 'รายการ';
  @Input() icon = 'analytics';
  @Input() tone: 'blue' | 'green' | 'amber' | 'red' | 'purple' = 'blue';
}

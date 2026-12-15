import { CommonModule } from '@angular/common';
import { Component, Input, TemplateRef } from '@angular/core';
import { StatusBadgeComponent } from '../status-badge/status-badge.component';

export interface DataTableColumn {
  key: string;
  label: string;
  type?: 'text' | 'status' | 'date' | 'number';
}

@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [CommonModule, StatusBadgeComponent],
  template: `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            @for (column of columns; track column.key) {
              <th>{{ column.label }}</th>
            }
            @if (actionsTemplate) {
              <th>จัดการ</th>
            }
          </tr>
        </thead>
        <tbody>
          @for (row of rows; track row[idKey] || $index) {
            <tr>
              @for (column of columns; track column.key) {
                <td>
                  @switch (column.type) {
                    @case ('status') {
                      <app-status-badge [status]="cell(row, column.key)" />
                    }
                    @case ('date') {
                      {{ cell(row, column.key) ? (cell(row, column.key) | date: 'mediumDate') : '-' }}
                    }
                    @default {
                      {{ cell(row, column.key) || '-' }}
                    }
                  }
                </td>
              }
              @if (actionsTemplate) {
                <td>
                  <ng-container [ngTemplateOutlet]="actionsTemplate" [ngTemplateOutletContext]="{ $implicit: row }" />
                </td>
              }
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class DataTableComponent<T extends Record<string, unknown> = Record<string, unknown>> {
  @Input() columns: DataTableColumn[] = [];
  @Input() rows: T[] = [];
  @Input() idKey = 'id';
  @Input() actionsTemplate?: TemplateRef<{ $implicit: T }>;

  cell(row: T, key: string): string {
    const value = row[key];
    return value == null ? '' : String(value);
  }
}

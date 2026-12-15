import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';

export interface FilterOption {
  label: string;
  value: string;
}

@Component({
  selector: 'app-search-filter',
  standalone: true,
  imports: [FormsModule, MatIconModule],
  template: `
    <section class="toolbar-card" aria-label="ค้นหาและตัวกรอง">
      <label>
        <span>{{ searchLabel }}</span>
        <input type="search" [placeholder]="placeholder" [(ngModel)]="term" (ngModelChange)="termChange.emit($event)" />
      </label>

      @if (statusOptions.length) {
        <label>
          <span>{{ filterLabel }}</span>
          <select [(ngModel)]="status" (ngModelChange)="statusChange.emit($event)">
            @for (option of statusOptions; track option.value) {
              <option [value]="option.value">{{ option.label }}</option>
            }
          </select>
        </label>
      }

      <button type="button" class="button secondary" (click)="reset()">
        <mat-icon aria-hidden="true">refresh</mat-icon>
        ล้างตัวกรอง
      </button>
    </section>
  `,
})
export class SearchFilterComponent {
  @Input() placeholder = 'ค้นหา...';
  @Input() searchLabel = 'ค้นหา';
  @Input() filterLabel = 'สถานะ';
  @Input() statusOptions: FilterOption[] = [];
  @Input() term = '';
  @Input() status = 'all';
  @Output() termChange = new EventEmitter<string>();
  @Output() statusChange = new EventEmitter<string>();

  reset(): void {
    this.term = '';
    this.status = 'all';
    this.termChange.emit(this.term);
    this.statusChange.emit(this.status);
  }
}

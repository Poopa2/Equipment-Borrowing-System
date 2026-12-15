import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [MatIconModule],
  template: `
    @if (open) {
      <div class="dialog-backdrop" role="presentation">
        <section class="dialog-surface" role="dialog" aria-modal="true" [attr.aria-label]="title">
          <div class="card-header">
            <div>
              <h2>{{ title }}</h2>
              <p class="muted">{{ message }}</p>
            </div>
            <button class="icon-button" type="button" aria-label="ปิด" (click)="cancel.emit()">
              <mat-icon aria-hidden="true">close</mat-icon>
            </button>
          </div>
          <div class="actions">
            <button class="button secondary" type="button" (click)="cancel.emit()">{{ cancelLabel }}</button>
            <button class="button danger" type="button" (click)="confirm.emit()">{{ confirmLabel }}</button>
          </div>
        </section>
      </div>
    }
  `,
  styles: [
    `
      .dialog-backdrop {
        align-items: center;
        background: rgb(4 17 46 / 48%);
        display: flex;
        inset: 0;
        justify-content: center;
        padding: 20px;
        position: fixed;
        z-index: 100;
      }

      .dialog-surface {
        max-width: 480px;
        width: min(100%, 480px);
      }
    `,
  ],
})
export class ConfirmDialogComponent {
  @Input() open = false;
  @Input() title = 'ยืนยันการดำเนินการ';
  @Input() message = 'คุณต้องการดำเนินการต่อหรือไม่';
  @Input() confirmLabel = 'ยืนยัน';
  @Input() cancelLabel = 'ยกเลิก';
  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();
}

import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin } from 'rxjs';
import { BorrowRequest } from '../../../core/models/borrow-request.model';
import { EquipmentConditionStatus } from '../../../core/models/equipment.model';
import { ReturnRecord } from '../../../core/models/return-record.model';
import { BorrowRequestService } from '../../../core/services/borrow-request.service';
import { ReturnRecordService } from '../../../core/services/return-record.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatCardComponent } from '../../../shared/components/stat-card/stat-card.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-return-management-page',
  standalone: true,
  imports: [
    CommonModule,
    ConfirmDialogComponent,
    EmptyStateComponent,
    MatIconModule,
    PageHeaderComponent,
    ReactiveFormsModule,
    StatCardComponent,
    StatusBadgeComponent,
  ],
  template: `
    <app-page-header
      title="จัดการการคืน"
      breadcrumb="หน้าหลัก › จัดการการคืน"
      subtitle="ติดตามรายการคืนอุปกรณ์ ตรวจรับสภาพ และบันทึกหมายเหตุ"
    >
      <button class="button" type="button" (click)="formVisible.set(true)">
        <mat-icon aria-hidden="true">assignment_return</mat-icon>
        บันทึกคืน
      </button>
    </app-page-header>

    <section class="metric-grid">
      <app-stat-card label="คืนแล้ว" [value]="records().length" note="รายการ" icon="assignment_return" tone="green" />
      <app-stat-card label="รอรับคืน" [value]="approvedRequests().length" note="คำขอ" icon="schedule" tone="amber" />
    </section>

    @if (formVisible()) {
      <form class="form-panel section-gap" [formGroup]="form" (ngSubmit)="askCreateReturn()">
        <h2>บันทึกการคืน</h2>
        @if (errorMessage()) {
          <div class="alert error">{{ errorMessage() }}</div>
        }
        <div class="form-grid">
          <label>
            <span>คำขอที่อนุมัติแล้ว</span>
            <select formControlName="borrowRequestId">
              <option [ngValue]="0">เลือกคำขอ</option>
              @for (request of approvedRequests(); track request.id) {
                <option [ngValue]="request.id">{{ request.requestNo }} - {{ request.borrowerName }}</option>
              }
            </select>
          </label>
          <label>
            <span>สภาพตอนคืน</span>
            <select formControlName="overallCondition">
              @for (option of conditionOptions; track option.value) {
                <option [value]="option.value">{{ option.label }}</option>
              }
            </select>
          </label>
        </div>
        <label>
          <span>หมายเหตุ</span>
          <textarea rows="3" formControlName="notes"></textarea>
        </label>
        <div class="actions">
          <button class="button secondary" type="button" (click)="formVisible.set(false)">ยกเลิก</button>
          <button class="button" type="submit" [disabled]="form.invalid || isSubmitting()">
            <mat-icon aria-hidden="true">save</mat-icon>
            บันทึกคืน
          </button>
        </div>
      </form>
    }

    @if (!records().length) {
      <app-empty-state title="ยังไม่มีรายการคืน" message="รายการคืนจะแสดงเมื่อมีการบันทึกคืนอุปกรณ์" icon="assignment_return" />
    } @else {
      <div class="table-wrap section-gap">
        <table>
          <thead><tr><th>เลขที่คืน</th><th>คำขอยืม</th><th>วันที่คืน</th><th>สภาพ</th><th>ล่าช้า</th><th>ผู้รับคืน</th></tr></thead>
          <tbody>
            @for (record of records(); track record.id) {
              <tr>
                <td>{{ record.returnNo }}</td>
                <td>#{{ record.borrowRequestId }}</td>
                <td>{{ record.returnedAt | date: 'medium' }}</td>
                <td><app-status-badge [status]="record.overallCondition" [label]="record.overallCondition" /></td>
                <td>{{ record.isLate ? 'ใช่' : 'ไม่ใช่' }}</td>
                <td>{{ record.receivedBy }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }

    <app-confirm-dialog
      [open]="confirmReturn()"
      title="ยืนยันการบันทึกคืน"
      message="ต้องการบันทึกการคืนอุปกรณ์ตามข้อมูลนี้หรือไม่"
      confirmLabel="บันทึกคืน"
      (confirm)="createReturnRecord()"
      (cancel)="confirmReturn.set(false)"
    />
  `,
})
export class ReturnManagementComponent implements OnInit {
  private readonly borrowRequestService = inject(BorrowRequestService);
  private readonly formBuilder = inject(FormBuilder);
  private readonly returnRecordService = inject(ReturnRecordService);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly conditionOptions: { label: string; value: EquipmentConditionStatus }[] = [
    { label: 'ปกติ', value: 'Normal' },
    { label: 'ชำรุด', value: 'Damaged' },
    { label: 'ซ่อมบำรุง', value: 'Maintenance' },
    { label: 'สูญหาย', value: 'Lost' },
  ];
  protected readonly records = signal<ReturnRecord[]>([]);
  protected readonly approvedRequests = signal<BorrowRequest[]>([]);
  protected readonly formVisible = signal(false);
  protected readonly confirmReturn = signal(false);
  protected readonly isSubmitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly form = this.formBuilder.nonNullable.group({
    borrowRequestId: [0, [Validators.required, Validators.min(1)]],
    overallCondition: ['Normal' as EquipmentConditionStatus, Validators.required],
    notes: [''],
  });

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.returnRecordService.getReturnRecords().subscribe({
      next: (records) => this.records.set(records),
      error: (error: Error) => this.errorMessage.set(error.message),
    });
    forkJoin([
      this.borrowRequestService.getBorrowRequests({ status: 'Approved' }),
      this.borrowRequestService.getBorrowRequests({ status: 'Overdue' }),
    ]).subscribe({
      next: ([approved, overdue]) => this.approvedRequests.set([...approved, ...overdue]),
      error: (error: Error) => this.errorMessage.set(error.message),
    });
  }

  protected askCreateReturn(): void {
    this.form.markAllAsTouched();

    if (this.form.invalid) {
      return;
    }

    this.confirmReturn.set(true);
  }

  protected createReturnRecord(): void {
    const value = this.form.getRawValue();

    this.isSubmitting.set(true);
    this.errorMessage.set(null);
    this.returnRecordService
      .createReturnRecord({
        borrowRequestId: Number(value.borrowRequestId),
        overallCondition: value.overallCondition,
        notes: value.notes.trim() || null,
      })
      .subscribe({
        next: () => {
          this.snackBar.open('บันทึกคืนสำเร็จ', 'ปิด', { duration: 2500 });
          this.confirmReturn.set(false);
          this.formVisible.set(false);
          this.form.reset({ borrowRequestId: 0, overallCondition: 'Normal', notes: '' });
          this.load();
        },
        error: (error: Error) => {
          this.errorMessage.set(error.message);
          this.snackBar.open(error.message, 'ปิด', { duration: 4500 });
          this.confirmReturn.set(false);
          this.isSubmitting.set(false);
        },
        complete: () => this.isSubmitting.set(false),
      });
  }
}

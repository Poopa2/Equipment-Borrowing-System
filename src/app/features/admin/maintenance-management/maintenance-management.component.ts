import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Equipment } from '../../../core/models/equipment.model';
import { MaintenanceRecord } from '../../../core/models/maintenance-record.model';
import { EquipmentService } from '../../../core/services/equipment.service';
import { MaintenanceService } from '../../../core/services/maintenance.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatCardComponent } from '../../../shared/components/stat-card/stat-card.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-maintenance-management-page',
  standalone: true,
  imports: [CommonModule, ConfirmDialogComponent, MatIconModule, PageHeaderComponent, ReactiveFormsModule, StatCardComponent, StatusBadgeComponent],
  template: `
    <app-page-header
      title="จัดการซ่อมบำรุง"
      breadcrumb="หน้าหลัก › ซ่อมบำรุง"
      subtitle="ติดตามงานซ่อมและประวัติการตรวจสอบอุปกรณ์"
    >
      <button class="button" type="button" (click)="formVisible.set(true)">
        <mat-icon aria-hidden="true">add</mat-icon>
        แจ้งซ่อมใหม่
      </button>
    </app-page-header>

    <section class="metric-grid">
      <app-stat-card label="แจ้งซ่อมทั้งหมด" [value]="records().length" note="รายการ" icon="build" tone="blue" />
      <app-stat-card label="รอดำเนินการ" [value]="countStatus('Pending')" note="รายการ" icon="schedule" tone="amber" />
      <app-stat-card label="กำลังซ่อม" [value]="countStatus('Repairing')" note="รายการ" icon="construction" tone="purple" />
      <app-stat-card label="ซ่อมเสร็จแล้ว" [value]="countStatus('Completed')" note="รายการ" icon="check_circle" tone="green" />
    </section>

    @if (formVisible()) {
      <form class="form-panel section-gap" [formGroup]="form" (ngSubmit)="createMaintenanceRecord()">
        <h2>แจ้งซ่อมใหม่</h2>
        @if (errorMessage()) {
          <div class="alert error">{{ errorMessage() }}</div>
        }
        <div class="form-grid">
          <label>
            <span>อุปกรณ์</span>
            <select formControlName="equipmentId">
              <option [ngValue]="0">เลือกอุปกรณ์</option>
              @for (equipment of equipments(); track equipment.id) {
                <option [ngValue]="equipment.id">{{ equipment.name }}</option>
              }
            </select>
          </label>
          <label>
            <span>รายละเอียดปัญหา</span>
            <input formControlName="problemDescription" />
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
            บันทึกแจ้งซ่อม
          </button>
        </div>
      </form>
    }

    <div class="table-wrap section-gap">
      <table>
        <thead><tr><th>รหัสแจ้งซ่อม</th><th>อุปกรณ์</th><th>ปัญหา</th><th>วันที่แจ้ง</th><th>สถานะ</th><th>ผู้สร้าง</th><th>จัดการ</th></tr></thead>
        <tbody>
          @for (record of records(); track record.id) {
            <tr>
              <td>{{ record.maintenanceNo }}</td>
              <td>{{ record.equipmentName || '#' + record.equipmentId }}</td>
              <td>{{ record.problemDescription }}</td>
              <td>{{ record.reportedAt | date: 'mediumDate' }}</td>
              <td><app-status-badge [status]="record.status" /></td>
              <td>#{{ record.createdByUserId }}</td>
              <td>
                @if (record.status !== 'Completed' && record.status !== 'Cancelled') {
                  <button class="button compact" type="button" (click)="askComplete(record)">ปิดงานซ่อม</button>
                } @else {
                  <span class="muted">-</span>
                }
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>

    <app-confirm-dialog
      [open]="!!completingRecord()"
      title="ยืนยันการปิดงานซ่อม"
      [message]="'ต้องการเปลี่ยนสถานะ ' + (completingRecord()?.maintenanceNo || '') + ' เป็น Completed หรือไม่'"
      confirmLabel="ปิดงาน"
      (confirm)="completeMaintenanceRecord()"
      (cancel)="completingRecord.set(null)"
    />
  `,
})
export class MaintenanceManagementComponent implements OnInit {
  private readonly equipmentService = inject(EquipmentService);
  private readonly formBuilder = inject(FormBuilder);
  private readonly maintenanceService = inject(MaintenanceService);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly records = signal<MaintenanceRecord[]>([]);
  protected readonly equipments = signal<Equipment[]>([]);
  protected readonly formVisible = signal(false);
  protected readonly completingRecord = signal<MaintenanceRecord | null>(null);
  protected readonly isSubmitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly form = this.formBuilder.nonNullable.group({
    equipmentId: [0, [Validators.required, Validators.min(1)]],
    problemDescription: ['', [Validators.required, Validators.maxLength(1000)]],
    notes: [''],
  });

  ngOnInit(): void {
    this.load();
    this.equipmentService.getEquipments().subscribe({
      next: (equipments) => this.equipments.set(equipments),
      error: (error: Error) => this.errorMessage.set(error.message),
    });
  }

  protected load(): void {
    this.maintenanceService.getMaintenanceRecords().subscribe({
      next: (records) => this.records.set(records),
      error: (error: Error) => this.errorMessage.set(error.message),
    });
  }

  protected createMaintenanceRecord(): void {
    this.form.markAllAsTouched();

    if (this.form.invalid) {
      return;
    }

    const value = this.form.getRawValue();
    this.isSubmitting.set(true);
    this.errorMessage.set(null);
    this.maintenanceService
      .createMaintenanceRecord({
        equipmentId: Number(value.equipmentId),
        problemDescription: value.problemDescription.trim(),
        notes: value.notes.trim() || null,
      })
      .subscribe({
        next: () => {
          this.snackBar.open('บันทึกแจ้งซ่อมสำเร็จ', 'ปิด', { duration: 2500 });
          this.formVisible.set(false);
          this.form.reset({ equipmentId: 0, problemDescription: '', notes: '' });
          this.load();
        },
        error: (error: Error) => {
          this.errorMessage.set(error.message);
          this.snackBar.open(error.message, 'ปิด', { duration: 4500 });
          this.isSubmitting.set(false);
        },
        complete: () => this.isSubmitting.set(false),
      });
  }

  protected askComplete(record: MaintenanceRecord): void {
    this.completingRecord.set(record);
  }

  protected completeMaintenanceRecord(): void {
    const record = this.completingRecord();

    if (!record) {
      return;
    }

    this.maintenanceService.completeMaintenanceRecord(record.id, { notes: record.notes ?? null }).subscribe({
      next: () => {
        this.snackBar.open('ปิดงานซ่อมสำเร็จ', 'ปิด', { duration: 2500 });
        this.completingRecord.set(null);
        this.load();
      },
      error: (error: Error) => {
        this.snackBar.open(error.message, 'ปิด', { duration: 4500 });
        this.completingRecord.set(null);
      },
    });
  }

  protected countStatus(status: string): number {
    return this.records().filter((record) => record.status === status).length;
  }
}

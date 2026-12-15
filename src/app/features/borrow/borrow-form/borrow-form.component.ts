import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Equipment } from '../../../core/models/equipment.model';
import { BorrowRequestService } from '../../../core/services/borrow-request.service';
import { EquipmentService } from '../../../core/services/equipment.service';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';

@Component({
  selector: 'app-borrow-form-page',
  standalone: true,
  imports: [MatIconModule, PageHeaderComponent, ReactiveFormsModule, RouterLink],
  template: `
    <app-page-header
      title="ขอยืมอุปกรณ์"
      breadcrumb="หน้าหลัก › รายการอุปกรณ์ › ขอยืมอุปกรณ์"
      subtitle="เลือกอุปกรณ์ได้หลายรายการและกำหนดวันคืนเพื่อส่งคำขอให้ผู้ดูแลตรวจสอบ"
    >
      <a class="button secondary" routerLink="/equipments">
        <mat-icon aria-hidden="true">arrow_back</mat-icon>
        กลับรายการ
      </a>
    </app-page-header>

    <nav class="stepper" aria-label="ขั้นตอนการขอยืม">
      <span class="step done"><span class="step-number">1</span>เลือกอุปกรณ์</span>
      <span class="step active"><span class="step-number">2</span>กรอกข้อมูลการยืม</span>
      <span class="step"><span class="step-number">3</span>ตรวจสอบข้อมูล</span>
      <span class="step"><span class="step-number">4</span>เสร็จสิ้น</span>
    </nav>

    <section class="form-shell">
      <aside class="summary-panel">
        <h2>รายการอุปกรณ์ที่เลือก</h2>
        @if (!selectedEquipments().length) {
          <div class="alert warning">กรุณาเลือกอุปกรณ์อย่างน้อย 1 รายการ</div>
        } @else if (hasUnavailableSelection()) {
          <div class="alert error">มีอุปกรณ์ที่ถูกยืมหรือไม่พร้อมให้ยืม กรุณาลบออกก่อนส่งคำขอ</div>
        } @else {
          @for (item of selectedEquipments(); track item.id) {
            <div class="detail-row">
              <span>{{ item.assetCode || item.serialNumber || '#' + item.id }}</span>
              <strong>{{ item.name }}</strong>
              <button class="icon-button" type="button" aria-label="ลบออก" (click)="removeEquipment(item.id)">
                <mat-icon aria-hidden="true">close</mat-icon>
              </button>
            </div>
          }
        }

        <label class="section-gap">
          <span>เพิ่มอุปกรณ์</span>
          <select [value]="candidateEquipmentId()" (change)="candidateEquipmentId.set($any($event.target).valueAsNumber)">
            <option value="0">เลือกอุปกรณ์</option>
            @for (item of availableEquipments(); track item.id) {
              <option [value]="item.id">{{ item.name }}</option>
            }
          </select>
        </label>
        <button class="button secondary" type="button" (click)="addSelectedEquipment()">
          <mat-icon aria-hidden="true">add</mat-icon>
          เพิ่มเข้าคำขอ
        </button>
      </aside>

      <form [formGroup]="form" (ngSubmit)="submit()" class="form-panel">
        <h2>ข้อมูลการยืม</h2>
        @if (errorMessage()) {
          <div class="alert error">{{ errorMessage() }}</div>
        }
        <div class="form-grid">
          <label>
            <span>วันที่กำหนดคืน</span>
            <input type="date" formControlName="dueDate" />
          </label>
        </div>
        <label>
          <span>วัตถุประสงค์</span>
          <textarea rows="4" formControlName="purpose" placeholder="ระบุรายละเอียดการใช้งาน"></textarea>
          @if (form.controls.purpose.touched && form.controls.purpose.invalid) {
            <small class="field-error">กรุณาระบุวัตถุประสงค์</small>
          }
        </label>

        <div class="actions">
          <button class="button" type="submit" [disabled]="form.invalid || !selectedEquipments().length || hasUnavailableSelection() || isSubmitting()">
            <mat-icon aria-hidden="true">send</mat-icon>
            {{ isSubmitting() ? 'กำลังส่งคำขอ...' : 'ส่งคำขอยืม' }}
          </button>
        </div>
      </form>
    </section>
  `,
})
export class BorrowFormComponent implements OnInit {
  private readonly borrowRequestService = inject(BorrowRequestService);
  private readonly equipmentService = inject(EquipmentService);
  private readonly formBuilder = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly allEquipments = signal<Equipment[]>([]);
  protected readonly selectedEquipmentIds = signal<number[]>([]);
  protected readonly candidateEquipmentId = signal(0);
  protected readonly selectedEquipments = computed(() =>
    this.allEquipments().filter((equipment) => this.selectedEquipmentIds().includes(equipment.id))
  );
  protected readonly availableEquipments = computed(() =>
    this.allEquipments().filter((equipment) => this.isBorrowable(equipment) && !this.selectedEquipmentIds().includes(equipment.id))
  );
  protected readonly hasUnavailableSelection = computed(
    () =>
      this.selectedEquipmentIds().length !== this.selectedEquipments().length ||
      this.selectedEquipments().some((equipment) => !this.isBorrowable(equipment))
  );
  protected readonly isSubmitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly form = this.formBuilder.nonNullable.group({
    dueDate: [''],
    purpose: ['', [Validators.required, Validators.maxLength(1000)]],
  });

  ngOnInit(): void {
    const equipmentId = Number(this.route.snapshot.paramMap.get('equipmentId'));

    this.equipmentService.getEquipments({ isAvailable: true }).subscribe({
      next: (equipments) => {
        this.allEquipments.set(equipments);
        if (Number.isFinite(equipmentId) && equipmentId > 0) {
          const equipment = equipments.find((item) => item.id === equipmentId);

          if (equipment && this.isBorrowable(equipment)) {
            this.selectedEquipmentIds.set([equipmentId]);
            return;
          }

          this.loadRequestedEquipment(equipmentId);
        }
      },
      error: (error: Error) => this.errorMessage.set(error.message),
    });
  }

  protected addSelectedEquipment(): void {
    const id = Number(this.candidateEquipmentId());

    if (!id || this.selectedEquipmentIds().includes(id)) {
      return;
    }

    this.selectedEquipmentIds.update((ids) => [...ids, id]);
    this.candidateEquipmentId.set(0);
  }

  protected removeEquipment(id: number): void {
    this.selectedEquipmentIds.update((ids) => ids.filter((item) => item !== id));
  }

  protected submit(): void {
    this.form.markAllAsTouched();

    if (this.form.invalid || !this.selectedEquipmentIds().length || this.hasUnavailableSelection()) {
      if (this.hasUnavailableSelection()) {
        this.errorMessage.set('มีอุปกรณ์ที่ถูกยืมหรือไม่พร้อมให้ยืม กรุณาเลือกอุปกรณ์ใหม่');
      }
      return;
    }

    const value = this.form.getRawValue();
    this.isSubmitting.set(true);
    this.errorMessage.set(null);
    this.borrowRequestService
      .createBorrowRequest({
        dueDate: value.dueDate ? new Date(value.dueDate).toISOString() : null,
        purpose: value.purpose.trim(),
        items: this.selectedEquipmentIds().map((equipmentId) => ({ equipmentId, quantity: 1 })),
      })
      .subscribe({
        next: () => {
          this.snackBar.open('ส่งคำขอยืมสำเร็จ', 'ปิด', { duration: 2500 });
          this.reloadAvailableEquipments();
          void this.router.navigateByUrl('/my-requests');
        },
        error: (error: Error) => {
          this.errorMessage.set(error.message);
          this.snackBar.open(error.message, 'ปิด', { duration: 4500 });
          this.isSubmitting.set(false);
        },
        complete: () => this.isSubmitting.set(false),
      });
  }

  private loadRequestedEquipment(equipmentId: number): void {
    this.equipmentService.getEquipment(equipmentId).subscribe({
      next: (equipment) => {
        if (!this.isBorrowable(equipment)) {
          this.errorMessage.set('อุปกรณ์นี้ถูกยืมหรือไม่พร้อมให้ยืมแล้ว');
          return;
        }

        this.allEquipments.update((equipments) =>
          equipments.some((item) => item.id === equipment.id) ? equipments : [...equipments, equipment]
        );
        this.selectedEquipmentIds.set([equipment.id]);
      },
      error: (error: Error) => this.errorMessage.set(error.message),
    });
  }

  private reloadAvailableEquipments(): void {
    this.equipmentService.getEquipments({ isAvailable: true }).subscribe({
      next: (equipments) => this.allEquipments.set(equipments),
      error: () => undefined,
    });
  }

  private isBorrowable(equipment: Equipment): boolean {
    return equipment.isAvailable && equipment.conditionStatus === 'Normal';
  }
}

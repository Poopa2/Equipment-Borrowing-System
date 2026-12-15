import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AssetSource, AssetSourceType } from '../../../core/models/asset-source.model';
import { AssetSourceService } from '../../../core/services/asset-source.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatCardComponent } from '../../../shared/components/stat-card/stat-card.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-asset-source-management-page',
  standalone: true,
  imports: [ConfirmDialogComponent, MatIconModule, PageHeaderComponent, ReactiveFormsModule, StatCardComponent, StatusBadgeComponent],
  template: `
    <app-page-header
      title="แหล่งที่มาของอุปกรณ์"
      breadcrumb="หน้าหลัก › แหล่งที่มาของอุปกรณ์"
      subtitle="บริหารข้อมูลแหล่งที่มา ผู้รับผิดชอบ และบันทึกประกอบการจัดหา"
    >
      <button class="button" type="button" (click)="startCreate()">
        <mat-icon aria-hidden="true">add</mat-icon>
        เพิ่มแหล่งที่มาใหม่
      </button>
    </app-page-header>

    <section class="metric-grid">
      <app-stat-card label="แหล่งที่มาทั้งหมด" [value]="sources().length" note="รายการ" icon="account_balance" tone="blue" />
      <app-stat-card label="จัดซื้อ" [value]="countType('Procurement')" note="รายการ" icon="shopping_cart" tone="green" />
      <app-stat-card label="บริจาค" [value]="countType('Donation')" note="รายการ" icon="volunteer_activism" tone="purple" />
    </section>

    @if (formVisible()) {
      <form class="form-panel section-gap" [formGroup]="form" (ngSubmit)="save()">
        <h2>{{ editingSource() ? 'แก้ไขแหล่งที่มา' : 'เพิ่มแหล่งที่มา' }}</h2>
        @if (errorMessage()) {
          <div class="alert error">{{ errorMessage() }}</div>
        }
        <div class="form-grid">
          <label>
            <span>ชื่อแหล่งที่มา</span>
            <input formControlName="sourceName" />
            @if (form.controls.sourceName.touched && form.controls.sourceName.invalid) {
              <small class="field-error">กรุณากรอกชื่อแหล่งที่มา</small>
            }
          </label>
          <label>
            <span>ประเภท</span>
            <select formControlName="sourceType">
              @for (option of sourceTypeOptions; track option.value) {
                <option [value]="option.value">{{ option.label }}</option>
              }
            </select>
          </label>
          <label>
            <span>ผู้รับผิดชอบ</span>
            <input formControlName="responsiblePerson" />
          </label>
          <label>
            <span>ช่องทางติดต่อ</span>
            <input formControlName="contact" />
          </label>
        </div>
        <label>
          <span>หมายเหตุ</span>
          <textarea rows="3" formControlName="notes"></textarea>
        </label>
        <div class="actions">
          <button class="button secondary" type="button" (click)="cancelEdit()" [disabled]="isSubmitting()">ยกเลิก</button>
          <button class="button" type="submit" [disabled]="form.invalid || isSubmitting()">
            <mat-icon aria-hidden="true">save</mat-icon>
            {{ isSubmitting() ? 'กำลังบันทึก...' : 'บันทึก' }}
          </button>
        </div>
      </form>
    }

    <div class="table-wrap section-gap">
      <table>
        <thead><tr><th>#</th><th>แหล่งที่มา</th><th>ประเภท</th><th>ผู้รับผิดชอบ</th><th>ติดต่อ</th><th>หมายเหตุ</th><th>จัดการ</th></tr></thead>
        <tbody>
          @for (source of sources(); track source.id) {
            <tr>
              <td>{{ source.id }}</td>
              <td>{{ source.sourceName }}</td>
              <td><app-status-badge [status]="source.sourceType" [label]="sourceTypeLabel(source.sourceType)" /></td>
              <td>{{ source.responsiblePerson || '-' }}</td>
              <td>{{ source.contact || '-' }}</td>
              <td>{{ source.notes || '-' }}</td>
              <td>
                <div class="row-actions">
                  <button class="icon-button" type="button" aria-label="แก้ไข" (click)="startEdit(source)">
                    <mat-icon aria-hidden="true">edit</mat-icon>
                  </button>
                  <button class="icon-button" type="button" aria-label="ลบ" (click)="askDelete(source)">
                    <mat-icon aria-hidden="true">delete</mat-icon>
                  </button>
                </div>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>

    <app-confirm-dialog
      [open]="!!deletingSource()"
      title="ยืนยันการลบแหล่งที่มา"
      [message]="'ต้องการลบ ' + (deletingSource()?.sourceName || '') + ' หรือไม่'"
      confirmLabel="ลบ"
      (confirm)="deleteSource()"
      (cancel)="deletingSource.set(null)"
    />
  `,
})
export class AssetSourceManagementComponent implements OnInit {
  private readonly assetSourceService = inject(AssetSourceService);
  private readonly formBuilder = inject(FormBuilder);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly sourceTypeOptions: { label: string; value: AssetSourceType }[] = [
    { label: 'จัดซื้อ', value: 'Procurement' },
    { label: 'บริจาค', value: 'Donation' },
    { label: 'โอนย้าย', value: 'Transfer' },
    { label: 'ทรัพย์สินเดิม', value: 'ExistingAsset' },
  ];
  protected readonly sources = signal<AssetSource[]>([]);
  protected readonly formVisible = signal(false);
  protected readonly editingSource = signal<AssetSource | null>(null);
  protected readonly deletingSource = signal<AssetSource | null>(null);
  protected readonly isSubmitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly form = this.formBuilder.nonNullable.group({
    sourceName: ['', [Validators.required, Validators.maxLength(160)]],
    sourceType: ['Procurement' as AssetSourceType, Validators.required],
    responsiblePerson: [''],
    contact: [''],
    notes: [''],
  });

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.assetSourceService.getAssetSources().subscribe({
      next: (sources) => this.sources.set(sources),
      error: (error: Error) => this.errorMessage.set(error.message),
    });
  }

  protected startCreate(): void {
    this.errorMessage.set(null);
    this.editingSource.set(null);
    this.form.reset({
      sourceName: '',
      sourceType: 'Procurement',
      responsiblePerson: '',
      contact: '',
      notes: '',
    });
    this.formVisible.set(true);
  }

  protected startEdit(source: AssetSource): void {
    this.errorMessage.set(null);
    this.editingSource.set(source);
    this.form.reset({
      sourceName: source.sourceName,
      sourceType: source.sourceType,
      responsiblePerson: source.responsiblePerson ?? '',
      contact: source.contact ?? '',
      notes: source.notes ?? '',
    });
    this.formVisible.set(true);
  }

  protected cancelEdit(): void {
    this.formVisible.set(false);
    this.editingSource.set(null);
    this.errorMessage.set(null);
  }

  protected save(): void {
    this.form.markAllAsTouched();

    if (this.form.invalid) {
      return;
    }

    const value = this.form.getRawValue();
    const payload = {
      sourceName: value.sourceName.trim(),
      sourceType: value.sourceType,
      responsiblePerson: value.responsiblePerson.trim() || null,
      contact: value.contact.trim() || null,
      notes: value.notes.trim() || null,
    };
    const editing = this.editingSource();
    const request$ = editing
      ? this.assetSourceService.updateAssetSource(editing.id, payload)
      : this.assetSourceService.createAssetSource(payload);

    this.isSubmitting.set(true);
    this.errorMessage.set(null);
    request$.subscribe({
      next: () => {
        this.snackBar.open('บันทึกแหล่งที่มาสำเร็จ', 'ปิด', { duration: 2500 });
        this.cancelEdit();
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

  protected askDelete(source: AssetSource): void {
    this.deletingSource.set(source);
  }

  protected deleteSource(): void {
    const source = this.deletingSource();

    if (!source) {
      return;
    }

    this.assetSourceService.deleteAssetSource(source.id).subscribe({
      next: () => {
        this.snackBar.open('ลบแหล่งที่มาสำเร็จ', 'ปิด', { duration: 2500 });
        this.deletingSource.set(null);
        this.load();
      },
      error: (error: Error) => {
        this.errorMessage.set(error.message);
        this.snackBar.open(error.message, 'ปิด', { duration: 4500 });
        this.deletingSource.set(null);
      },
    });
  }

  protected countType(type: AssetSourceType): number {
    return this.sources().filter((source) => source.sourceType === type).length;
  }

  protected sourceTypeLabel(type: AssetSourceType): string {
    return this.sourceTypeOptions.find((option) => option.value === type)?.label ?? type;
  }
}

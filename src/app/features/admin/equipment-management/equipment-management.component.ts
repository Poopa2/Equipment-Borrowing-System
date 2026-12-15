import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { RouterLink } from '@angular/router';
import { Equipment } from '../../../core/models/equipment.model';
import { EquipmentService } from '../../../core/services/equipment.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { SearchFilterComponent } from '../../../shared/components/search-filter/search-filter.component';
import { StatCardComponent } from '../../../shared/components/stat-card/stat-card.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-equipment-management-page',
  standalone: true,
  imports: [ConfirmDialogComponent, MatIconModule, PageHeaderComponent, RouterLink, SearchFilterComponent, StatCardComponent, StatusBadgeComponent],
  template: `
    <app-page-header
      title="จัดการอุปกรณ์"
      breadcrumb="หน้าหลัก › จัดการอุปกรณ์"
      subtitle="จัดการรายการอุปกรณ์ สถานะ หมวดหมู่ และแหล่งที่มาของอุปกรณ์"
    >
      <a class="button" routerLink="/admin/equipments/new">
        <mat-icon aria-hidden="true">add</mat-icon>
        เพิ่มอุปกรณ์ใหม่
      </a>
    </app-page-header>

    <section class="metric-grid">
      <app-stat-card label="อุปกรณ์ทั้งหมด" [value]="equipments().length" note="รายการ" icon="inventory_2" tone="blue" />
      <app-stat-card label="ใช้งานได้" [value]="availableCount()" note="รายการ" icon="check_circle" tone="green" />
      <app-stat-card label="ไม่พร้อมใช้งาน" [value]="unavailableCount()" note="รายการ" icon="warning" tone="red" />
    </section>

    <app-search-filter
      placeholder="ค้นหาชื่ออุปกรณ์, Serial Number, รหัสครุภัณฑ์"
      [term]="searchTerm()"
      [status]="statusFilter()"
      [statusOptions]="statusOptions"
      (termChange)="searchTerm.set($event)"
      (statusChange)="statusFilter.set($event)"
    />

    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>รหัสครุภัณฑ์</th>
            <th>ชื่ออุปกรณ์</th>
            <th>หมวดหมู่</th>
            <th>Serial Number</th>
            <th>สถานะ</th>
            <th>จัดการ</th>
          </tr>
        </thead>
        <tbody>
          @for (equipment of filteredEquipments(); track equipment.id) {
            <tr>
              <td>{{ equipment.id }}</td>
              <td>{{ equipment.assetCode || '-' }}</td>
              <td>{{ equipment.name }}</td>
              <td>{{ equipment.category?.name || '-' }}</td>
              <td>{{ equipment.serialNumber || '-' }}</td>
              <td><app-status-badge [status]="equipment.isAvailable ? 'available' : 'unavailable'" /></td>
              <td>
                <div class="row-actions">
                  <a class="icon-button" [routerLink]="['/equipments', equipment.id]" aria-label="ดูรายละเอียด">
                    <mat-icon aria-hidden="true">visibility</mat-icon>
                  </a>
                  <a class="icon-button" [routerLink]="['/admin/equipments', equipment.id, 'edit']" aria-label="แก้ไข">
                    <mat-icon aria-hidden="true">edit</mat-icon>
                  </a>
                  <button class="icon-button" type="button" aria-label="ตรวจสภาพพร้อมยืม" (click)="inspectAsReady(equipment)">
                    <mat-icon aria-hidden="true">fact_check</mat-icon>
                  </button>
                  <button class="icon-button" type="button" aria-label="ส่งซ่อม" (click)="sendToMaintenance(equipment)">
                    <mat-icon aria-hidden="true">build</mat-icon>
                  </button>
                  <button class="icon-button" type="button" aria-label="ลบ" (click)="askDelete(equipment)">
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
      [open]="!!deletingEquipment()"
      title="ยืนยันการลบอุปกรณ์"
      [message]="'ต้องการลบ ' + (deletingEquipment()?.name || '') + ' หรือไม่'"
      confirmLabel="ลบ"
      (confirm)="deleteEquipment()"
      (cancel)="deletingEquipment.set(null)"
    />
  `,
})
export class EquipmentManagementComponent implements OnInit {
  private readonly equipmentService = inject(EquipmentService);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly equipments = signal<Equipment[]>([]);
  protected readonly searchTerm = signal('');
  protected readonly statusFilter = signal('all');
  protected readonly deletingEquipment = signal<Equipment | null>(null);
  protected readonly statusOptions = [
    { label: 'ทั้งหมด', value: 'all' },
    { label: 'ใช้งานได้', value: 'available' },
    { label: 'ไม่พร้อมใช้งาน', value: 'unavailable' },
  ];
  protected readonly availableCount = computed(() => this.equipments().filter((item) => item.isAvailable).length);
  protected readonly unavailableCount = computed(() => this.equipments().filter((item) => !item.isAvailable).length);
  protected readonly filteredEquipments = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const status = this.statusFilter();

    return this.equipments().filter((equipment) => {
      const matchesTerm =
        !term ||
        equipment.name.toLowerCase().includes(term) ||
        (equipment.serialNumber ?? '').toLowerCase().includes(term) ||
        (equipment.assetCode ?? '').toLowerCase().includes(term);
      const matchesStatus =
        status === 'all' ||
        (status === 'available' && equipment.isAvailable) ||
        (status === 'unavailable' && !equipment.isAvailable);
      return matchesTerm && matchesStatus;
    });
  });

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.equipmentService.getEquipments().subscribe({
      next: (equipments) => this.equipments.set(equipments),
      error: (error: Error) => this.snackBar.open(error.message, 'ปิด', { duration: 4500 }),
    });
  }

  protected askDelete(equipment: Equipment): void {
    this.deletingEquipment.set(equipment);
  }

  protected deleteEquipment(): void {
    const equipment = this.deletingEquipment();

    if (!equipment) {
      return;
    }

    this.equipmentService.deleteEquipment(equipment.id).subscribe({
      next: () => {
        this.snackBar.open('ลบอุปกรณ์สำเร็จ', 'ปิด', { duration: 2500 });
        this.deletingEquipment.set(null);
        this.load();
      },
      error: (error: Error) => {
        this.snackBar.open(error.message, 'ปิด', { duration: 4500 });
        this.deletingEquipment.set(null);
      },
    });
  }

  protected inspectAsReady(equipment: Equipment): void {
    this.equipmentService
      .inspectEquipment(equipment.id, {
        conditionStatus: 'Normal',
        isReadyForBorrow: true,
        notes: 'ตรวจสภาพจากหน้าจัดการอุปกรณ์',
      })
      .subscribe({
        next: () => {
          this.snackBar.open('บันทึกผลตรวจสภาพสำเร็จ', 'ปิด', { duration: 2500 });
          this.load();
        },
        error: (error: Error) => this.snackBar.open(error.message, 'ปิด', { duration: 4500 }),
      });
  }

  protected sendToMaintenance(equipment: Equipment): void {
    this.equipmentService
      .sendToMaintenance(equipment.id, {
        problemDescription: 'ส่งซ่อมจากหน้าจัดการอุปกรณ์',
        notes: 'โปรดตรวจสอบรายละเอียดเพิ่มเติม',
      })
      .subscribe({
        next: () => {
          this.snackBar.open('ส่งอุปกรณ์เข้าซ่อมบำรุงสำเร็จ', 'ปิด', { duration: 2500 });
          this.load();
        },
        error: (error: Error) => this.snackBar.open(error.message, 'ปิด', { duration: 4500 }),
      });
  }
}

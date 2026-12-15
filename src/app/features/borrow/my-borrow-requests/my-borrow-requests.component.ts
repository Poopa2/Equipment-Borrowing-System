import { CommonModule } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { RouterLink } from '@angular/router';
import { BorrowRequest } from '../../../core/models/borrow-request.model';
import { BorrowRequestService } from '../../../core/services/borrow-request.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { SearchFilterComponent } from '../../../shared/components/search-filter/search-filter.component';
import { StatCardComponent } from '../../../shared/components/stat-card/stat-card.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-my-borrow-requests-page',
  standalone: true,
  imports: [
    CommonModule,
    ConfirmDialogComponent,
    EmptyStateComponent,
    MatIconModule,
    PageHeaderComponent,
    RouterLink,
    SearchFilterComponent,
    StatCardComponent,
    StatusBadgeComponent,
  ],
  template: `
    <app-page-header
      title="คำขอยืมของฉัน"
      breadcrumb="หน้าหลัก › คำขอยืมของฉัน"
      subtitle="ตรวจสอบสถานะและประวัติคำขอยืมทั้งหมดของคุณ"
    >
      <a class="button" routerLink="/equipments">
        <mat-icon aria-hidden="true">add</mat-icon>
        สร้างคำขอใหม่
      </a>
    </app-page-header>

    <section class="metric-grid">
      <app-stat-card label="ทั้งหมด" [value]="requests().length" note="รายการ" icon="assignment" tone="blue" />
      <app-stat-card label="รอดำเนินการ" [value]="countStatus('Pending')" note="รายการ" icon="schedule" tone="amber" />
      <app-stat-card label="อนุมัติแล้ว" [value]="countStatus('Approved')" note="รายการ" icon="check_circle" tone="green" />
      <app-stat-card label="คืนแล้ว" [value]="countStatus('Returned')" note="รายการ" icon="assignment_return" tone="purple" />
    </section>

    <app-search-filter
      placeholder="ค้นหาเลขที่คำขอหรืออุปกรณ์"
      [term]="searchTerm()"
      [status]="statusFilter()"
      [statusOptions]="statusOptions"
      (termChange)="searchTerm.set($event)"
      (statusChange)="statusFilter.set($event)"
    />

    @if (!filteredRequests().length) {
      <app-empty-state title="ยังไม่มีคำขอยืม" message="เริ่มต้นจากการเลือกอุปกรณ์ที่ต้องการยืม" icon="assignment" />
    } @else {
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>เลขที่คำขอ</th>
              <th>อุปกรณ์</th>
              <th>วัตถุประสงค์</th>
              <th>กำหนดคืน</th>
              <th>สถานะ</th>
              <th>จัดการ</th>
            </tr>
          </thead>
          <tbody>
            @for (request of filteredRequests(); track request.id) {
              <tr>
                <td>{{ request.requestNo }}</td>
                <td>{{ request.equipmentName }}</td>
                <td>{{ request.purpose || '-' }}</td>
                <td>{{ request.dueDate ? (request.dueDate | date: 'mediumDate') : '-' }}</td>
                <td><app-status-badge [status]="request.status" /></td>
                <td>
                  <div class="row-actions">
                    <a class="button secondary compact" [routerLink]="['/my-requests', request.id]">
                      <mat-icon aria-hidden="true">visibility</mat-icon>
                      รายละเอียด
                    </a>
                    @if (request.status === 'Pending') {
                      <button class="button danger compact" type="button" (click)="askCancel(request)">ยกเลิก</button>
                    }
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }

    <app-confirm-dialog
      [open]="!!cancellingRequest()"
      title="ยืนยันการยกเลิกคำขอ"
      [message]="'ต้องการยกเลิกคำขอ ' + (cancellingRequest()?.requestNo || '') + ' หรือไม่'"
      confirmLabel="ยกเลิกคำขอ"
      (confirm)="cancelRequest()"
      (cancel)="cancellingRequest.set(null)"
    />
  `,
})
export class MyBorrowRequestsComponent implements OnInit {
  private readonly borrowRequestService = inject(BorrowRequestService);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly requests = signal<BorrowRequest[]>([]);
  protected readonly cancellingRequest = signal<BorrowRequest | null>(null);
  protected readonly searchTerm = signal('');
  protected readonly statusFilter = signal('all');
  protected readonly statusOptions = [
    { label: 'ทั้งหมด', value: 'all' },
    { label: 'รอดำเนินการ', value: 'Pending' },
    { label: 'อนุมัติแล้ว', value: 'Approved' },
    { label: 'คืนแล้ว', value: 'Returned' },
  ];
  protected readonly filteredRequests = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const status = this.statusFilter();

    return this.requests().filter((request) => {
      const matchesTerm =
        !term ||
        (request.requestNo ?? '').toLowerCase().includes(term) ||
        (request.equipmentName ?? '').toLowerCase().includes(term);
      const matchesStatus = status === 'all' || request.status === status;
      return matchesTerm && matchesStatus;
    });
  });

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.borrowRequestService.getBorrowRequests().subscribe({
      next: (requests) => this.requests.set(requests),
      error: (error: Error) => this.snackBar.open(error.message, 'ปิด', { duration: 4500 }),
    });
  }

  protected countStatus(status: string): number {
    return this.requests().filter((request) => request.status === status).length;
  }

  protected askCancel(request: BorrowRequest): void {
    this.cancellingRequest.set(request);
  }

  protected cancelRequest(): void {
    const request = this.cancellingRequest();

    if (!request) {
      return;
    }

    this.borrowRequestService.cancelBorrowRequest(request.id).subscribe({
      next: () => {
        this.snackBar.open('ยกเลิกคำขอสำเร็จ', 'ปิด', { duration: 2500 });
        this.cancellingRequest.set(null);
        this.load();
      },
      error: (error: Error) => {
        this.snackBar.open(error.message, 'ปิด', { duration: 4500 });
        this.cancellingRequest.set(null);
      },
    });
  }
}

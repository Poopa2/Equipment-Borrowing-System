import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BorrowRequest } from '../../../core/models/borrow-request.model';
import { BorrowRequestService } from '../../../core/services/borrow-request.service';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { TimelineComponent, TimelineItem } from '../../../shared/components/timeline/timeline.component';

@Component({
  selector: 'app-borrow-request-detail-page',
  standalone: true,
  imports: [CommonModule, MatIconModule, PageHeaderComponent, RouterLink, StatusBadgeComponent, TimelineComponent],
  template: `
    <app-page-header
      title="รายละเอียดคำขอยืม"
      breadcrumb="หน้าหลัก › คำขอยืมของฉัน › รายละเอียดคำขอ"
      subtitle="ตรวจสอบข้อมูลคำขอ รายการอุปกรณ์ และสถานะการดำเนินการ"
    >
      <a class="button secondary" routerLink="/my-requests">
        <mat-icon aria-hidden="true">arrow_back</mat-icon>
        กลับไปยังรายการ
      </a>
    </app-page-header>

    @if (request(); as item) {
      <section class="dashboard-grid">
        <article class="detail-panel">
          <h2>ข้อมูลคำขอยืม</h2>
          <div class="detail-row"><span>เลขที่คำขอ</span><strong>{{ item.requestNo }}</strong></div>
          <div class="detail-row"><span>ผู้ยืม</span><strong>{{ item.borrowerName }}</strong></div>
          <div class="detail-row"><span>อีเมล</span><strong>{{ item.borrowerEmail || '-' }}</strong></div>
          <div class="detail-row"><span>จำนวนรายการ</span><strong>{{ item.itemCount }}</strong></div>
          <div class="detail-row"><span>วันที่ยืม</span><strong>{{ item.borrowedAt ? (item.borrowedAt | date: 'medium') : '-' }}</strong></div>
          <div class="detail-row"><span>กำหนดคืน</span><strong>{{ item.dueDate ? (item.dueDate | date: 'mediumDate') : '-' }}</strong></div>
          <div class="detail-row"><span>สถานะ</span><app-status-badge [status]="item.status" /></div>
        </article>

        <article class="chart-card">
          <h2 class="chart-title">สถานะการดำเนินการ</h2>
          <app-timeline [items]="timeline()" />
        </article>
      </section>

      <section class="chart-card section-gap">
        <h2 class="chart-title">รายการอุปกรณ์</h2>
        <div class="table-wrap">
          <table>
            <thead><tr><th>อุปกรณ์</th><th>Serial</th><th>จำนวน</th><th>สภาพก่อนยืม</th></tr></thead>
            <tbody>
              @for (detail of item.items ?? []; track detail.id) {
                <tr>
                  <td>{{ detail.equipmentNameSnapshot }}</td>
                  <td>{{ detail.serialNumberSnapshot || '-' }}</td>
                  <td>{{ detail.quantity }}</td>
                  <td>{{ detail.conditionBeforeBorrow }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </section>
    }
  `,
})
export class BorrowRequestDetailComponent implements OnInit {
  private readonly borrowRequestService = inject(BorrowRequestService);
  private readonly route = inject(ActivatedRoute);

  protected readonly request = signal<BorrowRequest | null>(null);
  protected readonly timeline = signal<TimelineItem[]>([]);

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id')) || 1;
    this.borrowRequestService.getBorrowRequest(id).subscribe((request) => {
      this.request.set(request);
      this.timeline.set(
        (request.statusHistories ?? []).map((history) => ({
          title: history.newStatus,
          description: history.reason || '-',
          date: new Date(history.changedAt).toLocaleString('th-TH'),
          tone: history.newStatus === 'Rejected' || history.newStatus === 'Cancelled' ? 'danger' : 'success',
          icon: history.newStatus === 'Pending' ? 'schedule' : 'check',
        }))
      );
    });
  }
}

import { Component, inject, OnInit, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { BorrowRequest } from '../../../core/models/borrow-request.model';
import { BorrowRequestService } from '../../../core/services/borrow-request.service';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-borrow-review-page',
  standalone: true,
  imports: [MatIconModule, PageHeaderComponent, RouterLink, StatusBadgeComponent],
  template: `
    <app-page-header
      title="ตรวจสอบข้อมูลการยืม"
      breadcrumb="หน้าหลัก › ขอยืมอุปกรณ์ › ตรวจสอบข้อมูล"
      subtitle="ตรวจสอบคำขอยืมล่าสุดจากข้อมูลจริง"
    >
      <a class="button secondary" routerLink="/equipments">
        <mat-icon aria-hidden="true">arrow_back</mat-icon>
        เลือกอุปกรณ์เพิ่ม
      </a>
    </app-page-header>

    <nav class="stepper" aria-label="ขั้นตอนการขอยืม">
      <span class="step done"><span class="step-number">1</span>เลือกอุปกรณ์</span>
      <span class="step done"><span class="step-number">2</span>กรอกข้อมูลการยืม</span>
      <span class="step active"><span class="step-number">3</span>ตรวจสอบข้อมูล</span>
      <span class="step"><span class="step-number">4</span>เสร็จสิ้น</span>
    </nav>

    @if (latestRequest(); as request) {
      <section class="dashboard-grid">
        <article class="detail-panel">
          <h2>ข้อมูลคำขอยืมล่าสุด</h2>
          <div class="detail-row"><span>เลขที่คำขอ</span><strong>{{ request.requestNo }}</strong></div>
          <div class="detail-row"><span>ผู้ยืม</span><strong>{{ request.borrowerName }}</strong></div>
          <div class="detail-row"><span>อุปกรณ์</span><strong>{{ request.equipmentName }}</strong></div>
          <div class="detail-row"><span>วัตถุประสงค์</span><strong>{{ request.purpose || '-' }}</strong></div>
          <div class="detail-row"><span>สถานะ</span><app-status-badge [status]="request.status" /></div>
          <div class="actions">
            <a class="button" routerLink="/my-requests">
              <mat-icon aria-hidden="true">check_circle</mat-icon>
              ไปยังคำขอของฉัน
            </a>
          </div>
        </article>

        <article class="summary-panel">
          <h2>ข้อควรระวัง</h2>
          <div class="alert warning">กรุณาคืนอุปกรณ์ตามวันที่กำหนดและแจ้งเจ้าหน้าที่ทันทีหากพบความเสียหาย</div>
        </article>
      </section>
    }
  `,
})
export class BorrowReviewComponent implements OnInit {
  private readonly borrowRequestService = inject(BorrowRequestService);
  protected readonly latestRequest = signal<BorrowRequest | null>(null);

  ngOnInit(): void {
    this.borrowRequestService.getBorrowRequests().subscribe((requests) => this.latestRequest.set(requests[0]));
  }
}

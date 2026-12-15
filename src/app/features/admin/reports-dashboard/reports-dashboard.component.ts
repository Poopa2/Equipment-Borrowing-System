import { CommonModule } from '@angular/common';
import { Component, ElementRef, inject, OnInit, signal, ViewChild } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { ChartDatum, DashboardMetric, DashboardSummary } from '../../../core/models/dashboard.model';
import { DashboardService } from '../../../core/services/dashboard.service';
import { ReportExportService } from '../../../core/services/report-export.service';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatCardComponent } from '../../../shared/components/stat-card/stat-card.component';

@Component({
  selector: 'app-reports-dashboard-page',
  standalone: true,
  imports: [CommonModule, MatIconModule, PageHeaderComponent, StatCardComponent],
  template: `
    <app-page-header
      title="รายงานและสถิติ"
      breadcrumb="หน้าหลัก › รายงาน"
      subtitle="สรุปการใช้งาน คำขอยืม และประสิทธิภาพการบริหารอุปกรณ์"
    >
      <button class="button secondary no-print" type="button" [disabled]="!summary() || isExporting()" (click)="exportPdf()">
        <mat-icon aria-hidden="true">picture_as_pdf</mat-icon>
        {{ isExporting() ? 'กำลังส่งออก...' : 'ส่งออก PDF' }}
      </button>
      <button class="button no-print" type="button" [disabled]="!summary()" (click)="printReport()">
        <mat-icon aria-hidden="true">print</mat-icon>
        พิมพ์รายงาน
      </button>
    </app-page-header>

    <section class="toolbar-card no-print">
      <label><span>ช่วงวันที่</span><input type="text" value="ข้อมูลปัจจุบันทั้งหมด" readonly /></label>
      <label><span>หมวดหมู่</span><select><option>ทั้งหมด</option></select></label>
      <label><span>สถานะ</span><select><option>ทั้งหมด</option></select></label>
      <button class="button" type="button" (click)="reload()">แสดงผล</button>
    </section>

    @if (errorMessage()) {
      <div class="alert error">{{ errorMessage() }}</div>
    }

    <section #reportContent class="print-section report-print-surface" data-report-content="true">
      @if (summary(); as report) {
        <header class="print-report-heading">
          <h2>รายงานระบบยืม-คืนอุปกรณ์ภายในสถานศึกษา</h2>
          <p class="muted">วันที่ออกรายงาน {{ formatThaiDateTime(exportedAt()) }}</p>
          <p class="muted">ช่วงวันที่: ข้อมูลปัจจุบันทั้งหมด</p>
        </header>

        <section class="metric-grid">
          @for (metric of metrics(); track metric.label) {
            <app-stat-card [label]="metric.label" [value]="metric.value" [note]="metric.note || 'รายการ'" [icon]="metric.icon" [tone]="metric.tone" />
          }
        </section>

        <section class="dashboard-grid">
          <article class="chart-card">
            <h2 class="chart-title">สรุปสถานะคำขอยืม</h2>
            <div class="bar-list">
              @for (item of chart(); track item.label) {
                <div class="bar-row">
                  <header><span>{{ item.label }}</span><strong>{{ item.value }}</strong></header>
                  <span class="bar-track"><span class="bar-fill" [style.width.%]="barWidth(item.value)"></span></span>
                </div>
              }
            </div>
          </article>

          <article class="chart-card">
            <h2 class="chart-title">สรุปข้อมูลสำคัญ</h2>
            <div class="detail-row"><span>อุปกรณ์ทั้งหมด</span><strong>{{ report.totalEquipments }}</strong></div>
            <div class="detail-row"><span>พร้อมใช้งาน</span><strong>{{ report.availableEquipments }}</strong></div>
            <div class="detail-row"><span>ถูกยืม</span><strong>{{ report.borrowedEquipments }}</strong></div>
            <div class="detail-row"><span>ซ่อมบำรุง</span><strong>{{ report.maintenanceEquipments }}</strong></div>
            <div class="detail-row"><span>คำขอยืมทั้งหมด</span><strong>{{ totalBorrowRequests(report) }}</strong></div>
            <div class="detail-row"><span>รออนุมัติ</span><strong>{{ report.pendingRequests }}</strong></div>
            <div class="detail-row"><span>คืนแล้ว</span><strong>{{ report.returnedRequests }}</strong></div>
            <div class="detail-row"><span>หมวดหมู่ที่ถูกยืมมากที่สุด</span><strong>{{ popularCategoryLabel() }}</strong></div>
          </article>
        </section>

        <section class="dashboard-grid section-gap">
          <article class="chart-card">
            <h2 class="chart-title">คำขอยืมล่าสุด</h2>
            @if (report.recentBorrowRequests.length) {
              <div class="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>เลขคำขอ</th>
                      <th>ผู้ยืม</th>
                      <th>อุปกรณ์</th>
                      <th>สถานะ</th>
                      <th>วันที่ขอ</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (request of report.recentBorrowRequests; track request.id) {
                      <tr>
                        <td>{{ request.requestNo }}</td>
                        <td>{{ request.borrowerName }}</td>
                        <td>{{ request.equipmentName || request.itemCount + ' รายการ' }}</td>
                        <td>{{ statusLabel(request.status) }}</td>
                        <td>{{ formatThaiDateTime(request.requestedAt) }}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            } @else {
              <p class="muted">ยังไม่มีคำขอยืมล่าสุด</p>
            }
          </article>

          <article class="chart-card">
            <h2 class="chart-title">รายการคืนล่าสุด</h2>
            @if (report.recentReturnRecords.length) {
              <div class="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>เลขคืน</th>
                      <th>ผู้ยืม</th>
                      <th>อุปกรณ์</th>
                      <th>สภาพ</th>
                      <th>วันที่คืน</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (record of report.recentReturnRecords; track record.id) {
                      <tr>
                        <td>{{ record.returnNo || 'RT-' + record.id }}</td>
                        <td>{{ record.borrowerName || '-' }}</td>
                        <td>{{ record.equipmentName || '-' }}</td>
                        <td>{{ conditionLabel(record.conditionStatus || record.overallCondition) }}</td>
                        <td>{{ formatThaiDateTime(record.returnedAt) }}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            } @else {
              <p class="muted">ยังไม่มีรายการคืนล่าสุด</p>
            }
          </article>
        </section>
      }
    </section>
  `,
})
export class ReportsDashboardComponent implements OnInit {
  @ViewChild('reportContent') private readonly reportContent?: ElementRef<HTMLElement>;

  private readonly dashboardService = inject(DashboardService);
  private readonly reportExportService = inject(ReportExportService);
  protected readonly summary = signal<DashboardSummary | null>(null);
  protected readonly metrics = signal<DashboardMetric[]>([]);
  protected readonly chart = signal<ChartDatum[]>([]);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly exportedAt = signal(new Date());
  protected readonly isExporting = signal(false);

  ngOnInit(): void {
    this.reload();
  }

  protected reload(): void {
    this.errorMessage.set(null);
    this.exportedAt.set(new Date());
    this.dashboardService.getSummary().subscribe({
      next: (summary) => this.summary.set(summary),
      error: (error: Error) => this.errorMessage.set(error.message),
    });
    this.dashboardService.getAdminMetrics().subscribe((metrics) => this.metrics.set(metrics));
    this.dashboardService.getBorrowStatusChart().subscribe((chart) => this.chart.set(chart));
  }

  protected async exportPdf(): Promise<void> {
    const report = this.summary();
    const element = this.reportContent?.nativeElement;

    if (!report || !element) {
      return;
    }

    this.exportedAt.set(new Date());
    this.errorMessage.set(null);
    this.isExporting.set(true);

    try {
      await this.reportExportService.exportThaiReport(element);
    } catch (error) {
      this.errorMessage.set(error instanceof Error ? error.message : 'ไม่สามารถส่งออก PDF ได้');
    } finally {
      this.isExporting.set(false);
    }
  }

  protected printReport(): void {
    this.exportedAt.set(new Date());
    window.print();
  }

  protected barWidth(value: number): number {
    const max = Math.max(...this.chart().map((item) => item.value), 1);

    return Math.max(6, Math.round((value / max) * 100));
  }

  protected totalBorrowRequests(report: DashboardSummary): number {
    return report.pendingRequests + report.approvedRequests + report.returnedRequests + report.overdueRequests;
  }

  protected statusLabel(status: string | null | undefined): string {
    const labels: Record<string, string> = {
      Pending: 'รอดำเนินการ',
      Approved: 'อนุมัติแล้ว',
      Rejected: 'ปฏิเสธ',
      Returned: 'คืนแล้ว',
      Cancelled: 'ยกเลิก',
      Overdue: 'เกินกำหนด',
    };

    return status ? labels[status] ?? status : '-';
  }

  protected conditionLabel(condition: string | null | undefined): string {
    const labels: Record<string, string> = {
      Normal: 'ปกติ',
      Damaged: 'ชำรุด',
      Maintenance: 'ซ่อมบำรุง',
      Lost: 'สูญหาย',
    };

    return condition ? labels[condition] ?? condition : '-';
  }

  protected formatThaiDateTime(value: string | Date | null | undefined): string {
    if (!value) {
      return '-';
    }

    const date = value instanceof Date ? value : new Date(value);

    if (Number.isNaN(date.getTime())) {
      return '-';
    }

    return date.toLocaleString('th-TH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  protected popularCategoryLabel(): string {
    return 'ยังไม่มีข้อมูล';
  }
}

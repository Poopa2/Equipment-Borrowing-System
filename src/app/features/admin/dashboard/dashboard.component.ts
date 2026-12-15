import { Component, inject, OnInit, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { BorrowRequest } from '../../../core/models/borrow-request.model';
import { ChartDatum, DashboardMetric } from '../../../core/models/dashboard.model';
import { Equipment } from '../../../core/models/equipment.model';
import { DashboardService } from '../../../core/services/dashboard.service';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatCardComponent } from '../../../shared/components/stat-card/stat-card.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-admin-dashboard-page',
  standalone: true,
  imports: [MatIconModule, PageHeaderComponent, RouterLink, StatCardComponent, StatusBadgeComponent],
  template: `
    <app-page-header
      title="แดชบอร์ดผู้ดูแลระบบ"
      breadcrumb="หน้าหลัก › แดชบอร์ดผู้ดูแล"
      subtitle="ภาพรวมอุปกรณ์ คำขอยืม และงานที่ควรติดตาม"
    >
      <a class="button secondary" routerLink="/admin/reports">
        <mat-icon aria-hidden="true">bar_chart</mat-icon>
        รายงาน
      </a>
      <a class="button" routerLink="/admin/equipments/new">
        <mat-icon aria-hidden="true">add</mat-icon>
        เพิ่มอุปกรณ์ใหม่
      </a>
    </app-page-header>

    <section class="metric-grid">
      @for (metric of metrics(); track metric.label) {
        <app-stat-card [label]="metric.label" [value]="metric.value" [note]="metric.note || 'รายการ'" [icon]="metric.icon" [tone]="metric.tone" />
      }
    </section>

    <section class="dashboard-grid">
      <article class="chart-card">
        <h2 class="chart-title">สถานะคำขอยืม</h2>
        <div class="bar-list">
          @for (item of borrowStatusChart(); track item.label) {
            <div class="bar-row">
              <header>
                <span>{{ item.label }}</span>
                <strong>{{ item.value }}</strong>
              </header>
              <span class="bar-track"><span class="bar-fill" [style.width.%]="item.value * 4"></span></span>
            </div>
          }
        </div>
      </article>

      <article class="chart-card">
        <h2 class="chart-title">คำขอยืมล่าสุด</h2>
        <div class="bar-list">
          @for (request of recentRequests(); track request.id) {
            <div class="detail-row">
              <span>{{ request.requestNo }}</span>
              <strong>{{ request.borrowerName }}</strong>
              <app-status-badge [status]="request.status" />
            </div>
          }
        </div>
      </article>
    </section>

    <section class="chart-card section-gap">
      <h2 class="chart-title">อุปกรณ์ที่ถูกยืมบ่อย</h2>
      <div class="bar-list">
        @for (equipment of popularEquipments(); track equipment.id) {
          <div class="bar-row">
            <header>
              <span>{{ equipment.name }}</span>
              <strong>{{ equipment.category?.name }}</strong>
            </header>
            <span class="bar-track"><span class="bar-fill" [style.width.%]="equipment.id * 18"></span></span>
          </div>
        }
      </div>
    </section>
  `,
})
export class DashboardComponent implements OnInit {
  private readonly dashboardService = inject(DashboardService);

  protected readonly metrics = signal<DashboardMetric[]>([]);
  protected readonly borrowStatusChart = signal<ChartDatum[]>([]);
  protected readonly recentRequests = signal<BorrowRequest[]>([]);
  protected readonly popularEquipments = signal<Equipment[]>([]);

  ngOnInit(): void {
    this.dashboardService.getAdminMetrics().subscribe((metrics) => this.metrics.set(metrics));
    this.dashboardService.getBorrowStatusChart().subscribe((chart) => this.borrowStatusChart.set(chart));
    this.dashboardService.getRecentBorrowRequests().subscribe((requests) => this.recentRequests.set(requests));
    this.dashboardService.getPopularEquipments().subscribe((equipments) => this.popularEquipments.set(equipments));
  }
}

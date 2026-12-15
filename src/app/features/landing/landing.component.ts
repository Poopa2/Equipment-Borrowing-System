import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { StatCardComponent } from '../../shared/components/stat-card/stat-card.component';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [MatIconModule, RouterLink, StatCardComponent],
  template: `
    <section class="landing-hero">
      <div>
        <span class="status info">ยินดีต้อนรับ</span>
        <h1>ระบบยืม-คืนอุปกรณ์ภายในสถานศึกษา</h1>
        <p>
          ค้นหา ตรวจสอบสถานะ ส่งคำขอยืม และติดตามการคืนอุปกรณ์ได้ในระบบเดียว
          ออกแบบตาม dashboard pattern จาก mockup เพื่อใช้งานได้รวดเร็วและสม่ำเสมอ
        </p>
        <div class="actions">
          <a class="button" routerLink="/equipments">
            <mat-icon aria-hidden="true">search</mat-icon>
            ดูอุปกรณ์ทั้งหมด
          </a>
          <a class="button secondary" routerLink="/login">
            <mat-icon aria-hidden="true">login</mat-icon>
            เข้าสู่ระบบ
          </a>
        </div>
      </div>

      <div class="hero-device-card">
        <mat-icon aria-hidden="true">devices</mat-icon>
        <strong>Equipment Borrowing</strong>
        <span>Modern SaaS Dashboard</span>
      </div>
    </section>

    <section class="metric-grid landing-metrics">
      <app-stat-card label="อุปกรณ์ทั้งหมด" [value]="245" note="รายการ" icon="inventory_2" tone="blue" />
      <app-stat-card label="พร้อมให้ยืม" [value]="168" note="รายการ" icon="check_circle" tone="green" />
      <app-stat-card label="กำลังถูกยืม" [value]="62" note="รายการ" icon="hourglass_top" tone="amber" />
      <app-stat-card label="ซ่อมบำรุง" [value]="15" note="รายการ" icon="build" tone="red" />
    </section>
  `,
})
export class LandingComponent {}

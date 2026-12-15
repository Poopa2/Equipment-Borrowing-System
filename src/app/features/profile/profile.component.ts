import { Component, computed, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/services/auth.service';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { StatCardComponent } from '../../shared/components/stat-card/stat-card.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-profile-page',
  standalone: true,
  imports: [MatIconModule, PageHeaderComponent, StatCardComponent, StatusBadgeComponent],
  template: `
    <app-page-header
      title="โปรไฟล์ของฉัน"
      breadcrumb="หน้าหลัก › โปรไฟล์ของฉัน"
      subtitle="จัดการข้อมูลส่วนตัว ที่อยู่ การแจ้งเตือน และความปลอดภัย"
    />

    <section class="dashboard-grid">
      <article class="summary-panel profile-card">
        <span class="avatar profile-avatar">{{ initials() }}</span>
        <h2>{{ user()?.fullName }}</h2>
        <p class="muted">{{ user()?.studentCode || '-' }}</p>
        <app-status-badge [status]="user()?.role || 'User'" />
        <div class="detail-row"><span>อีเมล</span><strong>{{ user()?.email }}</strong></div>
        <div class="detail-row"><span>เบอร์โทรศัพท์</span><strong>{{ user()?.phoneNumber || '-' }}</strong></div>
        <div class="detail-row"><span>หน่วยงาน</span><strong>{{ user()?.department || '-' }}</strong></div>
      </article>

      <article class="form-panel">
        <h2>ข้อมูลส่วนตัว</h2>
        <div class="form-grid">
          <label><span>ชื่อ - นามสกุล</span><input [value]="user()?.fullName" /></label>
          <label><span>อีเมล</span><input [value]="user()?.email" /></label>
          <label><span>รหัสนักศึกษา</span><input [value]="user()?.studentCode" /></label>
          <label><span>เบอร์โทรศัพท์</span><input [value]="user()?.phoneNumber" /></label>
          <label><span>หน่วยงาน</span><input [value]="user()?.department" /></label>
          <label><span>บทบาท</span><input [value]="user()?.role" /></label>
        </div>
        <div class="actions">
          <button class="button" type="button">
            <mat-icon aria-hidden="true">save</mat-icon>
            บันทึกข้อมูล
          </button>
        </div>
      </article>
    </section>

    <section class="metric-grid section-gap">
      <app-stat-card label="คำขอยืมทั้งหมด" [value]="12" note="รายการ" icon="assignment" tone="blue" />
      <app-stat-card label="รอดำเนินการ" [value]="2" note="รายการ" icon="schedule" tone="amber" />
      <app-stat-card label="อนุมัติแล้ว" [value]="7" note="รายการ" icon="check_circle" tone="green" />
      <app-stat-card label="คืนแล้ว" [value]="5" note="รายการ" icon="assignment_return" tone="purple" />
    </section>
  `,
})
export class ProfileComponent {
  private readonly authService = inject(AuthService);

  protected readonly user = this.authService.currentUser;
  protected readonly initials = computed(() => this.user()?.fullName.slice(0, 2) ?? 'ผู');
}

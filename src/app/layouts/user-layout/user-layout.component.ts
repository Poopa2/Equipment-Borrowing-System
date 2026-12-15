import { Component, computed, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-user-layout',
  standalone: true,
  imports: [MatIconModule, RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="app-shell">
      <aside class="app-sidebar" aria-label="เมนูผู้ใช้">
        <a class="app-brand" routerLink="/equipments" aria-label="ระบบยืม-คืนอุปกรณ์">
          <span class="brand-mark">EB</span>
          <span>
            <span class="brand-title">EQUIPMENT</span>
            <span class="brand-subtitle">BORROWING SYSTEM</span>
          </span>
        </a>

        <nav class="app-nav">
          <p class="nav-section-label">เมนูหลัก</p>
          <a class="app-nav-item" routerLink="/equipments" routerLinkActive="active">
            <mat-icon aria-hidden="true">inventory_2</mat-icon>
            <span>รายการอุปกรณ์</span>
          </a>
          <a class="app-nav-item" routerLink="/my-requests" routerLinkActive="active">
            <mat-icon aria-hidden="true">assignment</mat-icon>
            <span>คำขอยืมของฉัน</span>
          </a>
          <a class="app-nav-item" routerLink="/profile" routerLinkActive="active">
            <mat-icon aria-hidden="true">person</mat-icon>
            <span>โปรไฟล์</span>
          </a>

          @if (hasAdminAccess()) {
            <div class="nav-divider" aria-hidden="true"></div>
            <p class="nav-section-label">งานผู้ดูแลระบบ</p>
            <a class="app-nav-item" routerLink="/admin" routerLinkActive="active">
              <mat-icon aria-hidden="true">admin_panel_settings</mat-icon>
              <span>เข้าสู่เมนูจัดการ</span>
            </a>
          }
        </nav>

        <div class="sidebar-tip">
          <strong>เคล็ดลับ</strong>
          <p>ตรวจสอบสถานะและประวัติคำขอยืมได้จากเมนูคำขอยืมของฉัน</p>
        </div>
      </aside>

      <section class="app-workspace">
        <header class="app-topbar">
          <button class="icon-button" type="button" aria-label="เปิดเมนู">
            <mat-icon aria-hidden="true">menu</mat-icon>
          </button>
          <label class="global-search">
            <mat-icon aria-hidden="true">search</mat-icon>
            <input type="search" placeholder="ค้นหาอุปกรณ์ เช่น โปรเจคเตอร์, ไมโครโฟน..." />
          </label>
          <span aria-hidden="true"></span>
          <div class="topbar-actions">
            <button class="icon-button" type="button" aria-label="การแจ้งเตือน">
              <mat-icon aria-hidden="true">notifications</mat-icon>
              <span class="notification-dot">{{ unreadCount() }}</span>
            </button>
            <div class="user-chip" aria-label="ข้อมูลผู้ใช้">
              <span class="avatar">{{ initials() }}</span>
              <div>
                <span class="user-name">{{ userName() }}</span>
                <span class="status {{ roleStatusClass() }}">{{ roleLabel() }}</span>
              </div>
            </div>
            <button class="icon-button" type="button" aria-label="ออกจากระบบ" (click)="logout()">
              <mat-icon aria-hidden="true">logout</mat-icon>
            </button>
          </div>
        </header>

        <main class="app-main">
          <router-outlet />
          <footer class="app-footer">© 2025 Equipment Borrowing System | เวอร์ชัน 1.0.0</footer>
        </main>
      </section>
    </div>
  `,
})
export class UserLayoutComponent {
  private readonly authService = inject(AuthService);
  private readonly notificationService = inject(NotificationService);
  private readonly router = inject(Router);

  protected readonly userName = computed(() => this.authService.currentUser()?.fullName ?? 'ผู้ใช้งาน');
  protected readonly initials = computed(() => this.userName().slice(0, 2));
  protected readonly unreadCount = computed(() => this.notificationService.notifications().filter((item) => !item.read).length);
  protected readonly roleLabel = computed(() => {
    const role = this.authService.currentUser()?.role;
    return role === 'Admin' ? 'ผู้ดูแลระบบ' : 'ผู้ใช้งาน';
  });
  protected readonly roleStatusClass = computed(() => {
    const role = this.authService.currentUser()?.role;
    return role === 'Admin' ? 'purple' : 'neutral';
  });
  protected readonly hasAdminAccess = computed(() => this.authService.hasRole('Admin'));

  protected logout(): void {
    this.authService.logout(false);
    void this.router.navigateByUrl('/login');
  }
}

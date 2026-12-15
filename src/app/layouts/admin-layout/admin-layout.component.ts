import { Component, computed, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [MatIconModule, RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="app-shell">
      <aside class="app-sidebar" aria-label="เมนูผู้ดูแลระบบ">
        <a class="app-brand" [routerLink]="adminHomeRoute()" aria-label="Equipment Borrowing System">
          <span class="brand-mark">EB</span>
          <span>
            <span class="brand-title">EQUIPMENT</span>
            <span class="brand-subtitle">BORROWING SYSTEM</span>
          </span>
        </a>

        <nav class="app-nav">
          <p class="nav-section-label">เมนูหลัก</p>
          <a class="app-nav-item" routerLink="/admin" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">
            <mat-icon aria-hidden="true">dashboard</mat-icon>
            <span>แดชบอร์ดผู้ดูแล</span>
          </a>
          <a class="app-nav-item" routerLink="/admin/equipments" routerLinkActive="active">
            <mat-icon aria-hidden="true">inventory_2</mat-icon>
            <span>จัดการอุปกรณ์</span>
          </a>
          <a class="app-nav-item" routerLink="/admin/categories" routerLinkActive="active">
            <mat-icon aria-hidden="true">category</mat-icon>
            <span>หมวดหมู่</span>
          </a>
          <a class="app-nav-item" routerLink="/admin/asset-sources" routerLinkActive="active">
            <mat-icon aria-hidden="true">account_balance</mat-icon>
            <span>แหล่งที่มา</span>
          </a>
          <a class="app-nav-item" routerLink="/admin/borrow-requests" routerLinkActive="active">
            <mat-icon aria-hidden="true">assignment</mat-icon>
            <span>คำขอยืมทั้งหมด</span>
          </a>
          <a class="app-nav-item" routerLink="/admin/returns" routerLinkActive="active">
            <mat-icon aria-hidden="true">assignment_return</mat-icon>
            <span>จัดการการคืน</span>
          </a>
          <a class="app-nav-item" routerLink="/admin/maintenance" routerLinkActive="active">
            <mat-icon aria-hidden="true">build</mat-icon>
            <span>ซ่อมบำรุง</span>
          </a>
          <a class="app-nav-item" routerLink="/admin/reports" routerLinkActive="active">
            <mat-icon aria-hidden="true">bar_chart</mat-icon>
            <span>รายงาน</span>
          </a>

          <div class="nav-divider" aria-hidden="true"></div>
          <a class="app-nav-item" routerLink="/equipments" routerLinkActive="active">
            <mat-icon aria-hidden="true">person</mat-icon>
            <span>หน้าผู้ใช้</span>
          </a>
        </nav>

        <div class="sidebar-tip">
          <strong>เคล็ดลับ</strong>
          <p>ใช้รายงานเพื่อตรวจสอบอุปกรณ์ยอดนิยมและคำขอยืมที่ต้องติดตาม</p>
        </div>
      </aside>

      <section class="app-workspace">
        <header class="app-topbar">
          <button class="icon-button" type="button" aria-label="เปิดเมนู">
            <mat-icon aria-hidden="true">menu</mat-icon>
          </button>
          <label class="global-search">
            <mat-icon aria-hidden="true">search</mat-icon>
            <input type="search" placeholder="ค้นหาอุปกรณ์ คำขอยืม หรือเลขเอกสาร..." />
          </label>
          <span aria-hidden="true"></span>
          <div class="topbar-actions">
            <button class="icon-button" type="button" aria-label="การแจ้งเตือน">
              <mat-icon aria-hidden="true">notifications</mat-icon>
              <span class="notification-dot">{{ unreadCount() }}</span>
            </button>
            <div class="user-chip" aria-label="ข้อมูลผู้ดูแลระบบ">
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
export class AdminLayoutComponent {
  private readonly authService = inject(AuthService);
  private readonly notificationService = inject(NotificationService);
  private readonly router = inject(Router);

  protected readonly userName = computed(() => this.authService.currentUser()?.fullName ?? 'ผู้ดูแลระบบ');
  protected readonly initials = computed(() => this.userName().slice(0, 2));
  protected readonly unreadCount = computed(() => this.notificationService.notifications().filter((item) => !item.read).length);
  protected readonly adminHomeRoute = computed(() => '/admin');
  protected readonly roleLabel = computed(() => 'ผู้ดูแลระบบ');
  protected readonly roleStatusClass = computed(() => 'purple');

  protected logout(): void {
    this.authService.logout(false);
    void this.router.navigateByUrl('/login');
  }
}

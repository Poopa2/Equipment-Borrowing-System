import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-public-layout',
  standalone: true,
  imports: [MatIconModule, RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <section class="public-layout">
      <header class="public-topbar">
        <a class="app-brand public-brand" routerLink="/">
          <span class="brand-mark">EB</span>
          <span>
            <span class="brand-title">ระบบยืม-คืนอุปกรณ์</span>
            <span class="brand-subtitle">ภายในสถานศึกษา</span>
          </span>
        </a>

        <nav class="public-nav">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">หน้าแรก</a>
          <a routerLink="/login" routerLinkActive="active">เข้าสู่ระบบ</a>
          <a class="button" routerLink="/register">
            <mat-icon aria-hidden="true">person_add</mat-icon>
            สมัครสมาชิก
          </a>
        </nav>
      </header>

      <main>
        <router-outlet />
      </main>
    </section>
  `,
})
export class PublicLayoutComponent {}

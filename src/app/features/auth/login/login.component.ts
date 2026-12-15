import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [LoadingSpinnerComponent, MatIconModule, ReactiveFormsModule, RouterLink],
  template: `
    <section class="auth-shell">
      <aside class="auth-hero">
        <h1>ยืมง่าย คืนไว ใช้อุปกรณ์ได้อย่างมีประสิทธิภาพ</h1>
        <p>ระบบช่วยให้การยืมและคืนอุปกรณ์เป็นเรื่องง่าย สะดวก รวดเร็ว และตรวจสอบสถานะได้ตลอดเวลา</p>
        <div class="metric-grid">
          <div class="mini-feature"><mat-icon aria-hidden="true">event_available</mat-icon><span>จองง่าย</span></div>
          <div class="mini-feature"><mat-icon aria-hidden="true">verified_user</mat-icon><span>ปลอดภัย</span></div>
          <div class="mini-feature"><mat-icon aria-hidden="true">notifications</mat-icon><span>แจ้งเตือน</span></div>
        </div>
      </aside>

      <form class="auth-card" [formGroup]="form" (ngSubmit)="login()">
        <div class="auth-title">
          <span class="metric-icon blue"><mat-icon aria-hidden="true">lock</mat-icon></span>
          <h1>เข้าสู่ระบบ</h1>
        </div>

        @if (errorMessage()) {
          <div class="alert error">{{ errorMessage() }}</div>
        }

        @if (isSubmitting()) {
          <app-loading-spinner label="กำลังเข้าสู่ระบบ" />
        }

        <label>
          <span>อีเมล</span>
          <input type="email" formControlName="email" placeholder="กรอกอีเมล" autocomplete="username" />
        </label>
        @if (form.controls.email.touched && form.controls.email.invalid) {
          <p class="field-error">กรุณากรอกอีเมลให้ถูกต้อง</p>
        }

        <label>
          <span>รหัสผ่าน</span>
          <input type="password" formControlName="password" placeholder="กรอกรหัสผ่าน" autocomplete="current-password" />
        </label>
        @if (form.controls.password.touched && form.controls.password.invalid) {
          <p class="field-error">กรุณากรอกรหัสผ่านอย่างน้อย 6 ตัวอักษร</p>
        }

        <button class="button" type="submit" [disabled]="form.invalid || isSubmitting()">
          <mat-icon aria-hidden="true">login</mat-icon>
          {{ isSubmitting() ? 'กำลังเข้าสู่ระบบ' : 'เข้าสู่ระบบ' }}
        </button>
        <p class="muted">ยังไม่มีบัญชี? <a routerLink="/register">สมัครสมาชิก</a></p>
      </form>
    </section>
  `,
})
export class LoginComponent {
  private readonly authService = inject(AuthService);
  private readonly formBuilder = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly isSubmitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly form = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  protected login(): void {
    this.form.markAllAsTouched();

    if (this.form.invalid || this.isSubmitting()) {
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    this.authService.login(this.form.getRawValue()).subscribe({
      next: (session) => {
        this.snackBar.open(`เข้าสู่ระบบสำเร็จ: ${session.user.fullName}`, 'ปิด', { duration: 3000 });
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        void this.router.navigateByUrl(returnUrl || '/equipments');
      },
      error: (error: Error) => {
        this.errorMessage.set(error.message || 'เข้าสู่ระบบไม่สำเร็จ');
        this.snackBar.open('เข้าสู่ระบบไม่สำเร็จ', 'ปิด', { duration: 3500 });
        this.isSubmitting.set(false);
      },
    });
  }
}

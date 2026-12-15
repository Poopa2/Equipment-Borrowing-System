import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [LoadingSpinnerComponent, MatIconModule, ReactiveFormsModule, RouterLink],
  template: `
    <section class="auth-shell">
      <aside class="auth-hero">
        <h1>สมัครสมาชิก เริ่มต้นใช้งานระบบ</h1>
        <p>สร้างบัญชีเพื่อยืม-คืนอุปกรณ์ ตรวจสอบสถานะ และจัดการคำขอยืมของคุณได้ง่ายขึ้น</p>
      </aside>

      <form class="auth-card" [formGroup]="form" (ngSubmit)="register()">
        <div class="auth-title">
          <span class="metric-icon blue"><mat-icon aria-hidden="true">person_add</mat-icon></span>
          <h1>สมัครสมาชิก</h1>
        </div>

        @if (errorMessage()) {
          <div class="alert error">{{ errorMessage() }}</div>
        }

        @if (isSubmitting()) {
          <app-loading-spinner label="กำลังสมัครสมาชิก" />
        }

        <div class="form-grid">
          <label>
            <span>ชื่อ - นามสกุล</span>
            <input formControlName="fullName" placeholder="กรอกชื่อ - นามสกุล" autocomplete="name" />
          </label>
          <label>
            <span>อีเมล</span>
            <input type="email" formControlName="email" placeholder="example@email.com" autocomplete="email" />
          </label>
          <label>
            <span>รหัสนักศึกษา / บุคลากร</span>
            <input formControlName="studentCode" placeholder="65011001" />
          </label>
          <label>
            <span>เบอร์โทรศัพท์</span>
            <input formControlName="phoneNumber" placeholder="09x-xxx-xxxx" autocomplete="tel" />
          </label>
          <label>
            <span>รหัสผ่าน</span>
            <input type="password" formControlName="password" autocomplete="new-password" />
          </label>
          <label>
            <span>ยืนยันรหัสผ่าน</span>
            <input type="password" formControlName="confirmPassword" autocomplete="new-password" />
          </label>
        </div>

        @if (form.touched && form.invalid) {
          <p class="field-error">กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน และตรวจสอบรหัสผ่านให้ตรงกัน</p>
        }

        <div class="alert info">บัญชีที่สมัครผ่าน API จะได้รับบทบาท User ตาม backend ปัจจุบัน</div>

        <button class="button" type="submit" [disabled]="form.invalid || isSubmitting()">
          <mat-icon aria-hidden="true">arrow_forward</mat-icon>
          {{ isSubmitting() ? 'กำลังสมัครสมาชิก' : 'สมัครสมาชิก' }}
        </button>
        <p class="muted">มีบัญชีอยู่แล้ว? <a routerLink="/login">เข้าสู่ระบบ</a></p>
      </form>
    </section>
  `,
})
export class RegisterComponent {
  private readonly authService = inject(AuthService);
  private readonly formBuilder = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly isSubmitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly form = this.formBuilder.nonNullable.group(
    {
      fullName: ['', [Validators.required, Validators.maxLength(120)]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(160)]],
      studentCode: [''],
      phoneNumber: [''],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required, Validators.minLength(6)]],
    },
    {
      validators: (group) => {
        const password = group.get('password')?.value;
        const confirmPassword = group.get('confirmPassword')?.value;
        return password === confirmPassword ? null : { passwordMismatch: true };
      },
    }
  );

  protected register(): void {
    this.form.markAllAsTouched();

    if (this.form.invalid || this.isSubmitting()) {
      return;
    }

    const value = this.form.getRawValue();
    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    this.authService
      .register({
        fullName: value.fullName.trim(),
        email: value.email.trim(),
        password: value.password,
        studentCode: value.studentCode.trim() || null,
        phoneNumber: value.phoneNumber.trim() || null,
      })
      .subscribe({
        next: (session) => {
          this.snackBar.open(`สมัครสมาชิกสำเร็จ: ${session.user.fullName}`, 'ปิด', { duration: 3000 });
          void this.router.navigateByUrl('/equipments');
        },
        error: (error: Error) => {
          this.errorMessage.set(error.message || 'สมัครสมาชิกไม่สำเร็จ');
          this.snackBar.open('สมัครสมาชิกไม่สำเร็จ', 'ปิด', { duration: 3500 });
          this.isSubmitting.set(false);
        },
      });
  }
}

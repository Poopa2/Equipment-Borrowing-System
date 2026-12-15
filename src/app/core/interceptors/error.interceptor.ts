import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const errorInterceptor: HttpInterceptorFn = (request, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const snackBar = inject(MatSnackBar);

  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      const validationErrors = Array.isArray(error.error?.errors) ? error.error.errors.join('\n') : null;
      const message = validationErrors || error.error?.message || error.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อ';

      if (error.status === 401 && !request.url.includes('/account/login')) {
        authService.logout(false);
        snackBar.open('เซสชันหมดอายุ กรุณาเข้าสู่ระบบอีกครั้ง', 'ปิด', { duration: 3500 });
        void router.navigate(['/login'], { queryParams: { returnUrl: router.url } });
      }

      if (error.status === 403) {
        snackBar.open('คุณไม่มีสิทธิ์เข้าถึงหน้านี้', 'ปิด', { duration: 3500 });
      }

      return throwError(() => new Error(message));
    })
  );
};

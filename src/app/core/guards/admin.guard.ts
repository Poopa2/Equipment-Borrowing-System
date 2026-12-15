import { inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const adminGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const snackBar = inject(MatSnackBar);

  return authService.ensureCurrentUser().pipe(
    map((user) => {
      if (user?.role === 'Admin') {
        return true;
      }

      snackBar.open('คุณไม่มีสิทธิ์เข้าถึงเมนูผู้ดูแลระบบ', 'ปิด', { duration: 3500 });
      return router.createUrlTree(['/equipments']);
    })
  );
};

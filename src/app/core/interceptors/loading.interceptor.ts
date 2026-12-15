import { HttpInterceptorFn } from '@angular/common/http';
import { finalize } from 'rxjs';

let activeRequests = 0;

export const loadingInterceptor: HttpInterceptorFn = (request, next) => {
  activeRequests += 1;

  return next(request).pipe(
    finalize(() => {
      activeRequests = Math.max(0, activeRequests - 1);
    })
  );
};

export function getActiveHttpRequests(): number {
  return activeRequests;
}

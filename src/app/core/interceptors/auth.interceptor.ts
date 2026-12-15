import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

const anonymousEndpoints = ['/account/login', '/account/register'];

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  if (anonymousEndpoints.some((endpoint) => request.url.includes(endpoint))) {
    return next(request);
  }

  const token = inject(AuthService).getToken();

  if (!token) {
    return next(request);
  }

  return next(
    request.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    })
  );
};

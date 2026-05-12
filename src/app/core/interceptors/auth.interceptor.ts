import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';

const TOKEN_KEY = 'lc_access_token';

const PUBLIC_AUTH_ENDPOINTS = [
  environment.endpoints.auth.login,
  environment.endpoints.auth.refresh,
];

function getStoredToken(): string | null {
  return (
    localStorage.getItem(TOKEN_KEY) ||
    sessionStorage.getItem(TOKEN_KEY)
  );
}

function isPublicAuthEndpoint(url: string): boolean {
  return PUBLIC_AUTH_ENDPOINTS.some(endpoint =>
    url.includes(endpoint)
  );
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const token  = getStoredToken();

  const authReq = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !isPublicAuthEndpoint(req.url)) {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem('lc_user');
        sessionStorage.removeItem(TOKEN_KEY);
        sessionStorage.removeItem('lc_user');
        router.navigate(['/login']);
      }
      return throwError(() => error);
    })
  );
};

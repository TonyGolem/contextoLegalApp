import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { environment } from '../../../environments/environment';
import {
  LoginCredentials,
  AuthSessionResponse,
  AuthenticatedUserDto
} from '../models/login.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly ACCESS_TOKEN_KEY = 'lc_access_token';
  private readonly USER_KEY         = 'lc_user';

  private readonly endpoints = environment.endpoints.auth;

  constructor(
    private api: ApiService,
    private router: Router
  ) {}

  login(credentials: LoginCredentials): Observable<AuthSessionResponse> {
    return this.api.post<AuthSessionResponse>(this.endpoints.login, {
      email:    credentials.email,
      password: credentials.password,
      deviceId: null
    }).pipe(
      tap((res: AuthSessionResponse) => {
        sessionStorage.setItem(this.ACCESS_TOKEN_KEY, res.accessToken);
        sessionStorage.setItem(this.USER_KEY, JSON.stringify(res.user));
      })
    );
  }

  logout(): Observable<void> {
    return this.api.post<void>(this.endpoints.logout, {
      logoutAllDevices: false
    }).pipe(
      tap(() => this.clearSession())
    );
  }

  logoutAndRedirect(): void {
    this.logout().subscribe({
      next:  () => this.router.navigate(['/login']),
      error: () => {
        this.clearSession();
        this.router.navigate(['/login']);
      }
    });
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  getToken(): string | null {
    return (
      localStorage.getItem(this.ACCESS_TOKEN_KEY) ||
      sessionStorage.getItem(this.ACCESS_TOKEN_KEY)
    );
  }

  getCurrentUser(): AuthenticatedUserDto | null {
    const raw =
      localStorage.getItem(this.USER_KEY) ||
      sessionStorage.getItem(this.USER_KEY);
    return raw ? JSON.parse(raw) : null;
  }

  clearSession(): void {
    localStorage.removeItem(this.ACCESS_TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    sessionStorage.removeItem(this.ACCESS_TOKEN_KEY);
    sessionStorage.removeItem(this.USER_KEY);
  }
}

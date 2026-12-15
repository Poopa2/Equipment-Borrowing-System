import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { Inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, catchError, map, of, tap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthResponse, AuthSession, LoginRequest, RegisterRequest, RoleName, User, UserInfoResponse } from '../models/user.model';

const tokenStorageKey = 'equipment-borrowing-token';
const userStorageKey = 'equipment-borrowing-user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly currentUserSubject = new BehaviorSubject<User | null>(null);
  private readonly currentUserSignal = signal<User | null>(null);
  private readonly tokenSignal = signal<string | null>(null);
  private readonly isBrowser: boolean;

  readonly currentUser$ = this.currentUserSubject.asObservable();
  readonly currentUser = this.currentUserSignal.asReadonly();
  readonly token = this.tokenSignal.asReadonly();

  constructor(
    private readonly http: HttpClient,
    private readonly router: Router,
    @Inject(PLATFORM_ID) platformId: object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
    this.restoreSession();
  }

  login(request: LoginRequest): Observable<AuthSession> {
    return this.http.post<AuthResponse>(`${environment.apiUrl}/account/login`, request).pipe(
      map((response) => this.toSession(response)),
      tap((session) => this.setSession(session))
    );
  }

  register(request: RegisterRequest): Observable<AuthSession> {
    return this.http.post<AuthResponse>(`${environment.apiUrl}/account/register`, request).pipe(
      map((response) => this.toSession(response)),
      tap((session) => this.setSession(session))
    );
  }

  logout(redirect = true): void {
    this.clearSession();

    if (redirect) {
      void this.router.navigateByUrl('/login');
    }
  }

  getCurrentUser(): Observable<User> {
    return this.http.get<UserInfoResponse>(`${environment.apiUrl}/account/user-info`).pipe(
      map((response) => this.toUser(response)),
      tap((user) => this.setCurrentUser(user))
    );
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  getToken(): string | null {
    return this.tokenSignal() || this.readToken();
  }

  hasRole(role: RoleName): boolean {
    return this.currentUserSignal()?.role === role;
  }

  hasAnyRole(roles: RoleName[]): boolean {
    const role = this.currentUserSignal()?.role;
    return !!role && roles.includes(role);
  }

  ensureCurrentUser(): Observable<User | null> {
    const user = this.currentUserSignal();

    if (user) {
      return of(user);
    }

    if (!this.getToken()) {
      return of(null);
    }

    return this.getCurrentUser().pipe(
      catchError(() => {
        this.clearSession();
        return of(null);
      })
    );
  }

  private restoreSession(): void {
    const token = this.readToken();
    const cachedUser = this.readCachedUser();

    if (!token) {
      return;
    }

    this.tokenSignal.set(token);

    if (cachedUser) {
      this.setCurrentUser(cachedUser);
    }

    this.getCurrentUser()
      .pipe(
        catchError((error) => {
          this.clearSession();
          return throwError(() => error);
        })
      )
      .subscribe({ error: () => undefined });
  }

  private setSession(session: AuthSession): void {
    this.tokenSignal.set(session.accessToken);
    this.writeToken(session.accessToken);
    this.setCurrentUser(session.user);
  }

  private setCurrentUser(user: User): void {
    this.currentUserSubject.next(user);
    this.currentUserSignal.set(user);
    this.writeCachedUser(user);
  }

  private clearSession(): void {
    this.currentUserSubject.next(null);
    this.currentUserSignal.set(null);
    this.tokenSignal.set(null);

    if (this.isBrowser) {
      localStorage.removeItem(tokenStorageKey);
      localStorage.removeItem(userStorageKey);
    }
  }

  private toSession(response: AuthResponse): AuthSession {
    return {
      user: this.toUser(response),
      accessToken: response.token,
    };
  }

  private toUser(response: AuthResponse | UserInfoResponse): User {
    return {
      id: response.id,
      fullName: response.fullName,
      email: response.email,
      studentCode: 'studentCode' in response ? response.studentCode : null,
      phoneNumber: 'phoneNumber' in response ? response.phoneNumber : null,
      role: response.role,
    };
  }

  private readToken(): string | null {
    return this.isBrowser ? localStorage.getItem(tokenStorageKey) : null;
  }

  private writeToken(token: string): void {
    if (this.isBrowser) {
      localStorage.setItem(tokenStorageKey, token);
    }
  }

  private readCachedUser(): User | null {
    if (!this.isBrowser) {
      return null;
    }

    const value = localStorage.getItem(userStorageKey);

    if (!value) {
      return null;
    }

    try {
      return JSON.parse(value) as User;
    } catch {
      return null;
    }
  }

  private writeCachedUser(user: User): void {
    if (this.isBrowser) {
      localStorage.setItem(userStorageKey, JSON.stringify(user));
    }
  }
}

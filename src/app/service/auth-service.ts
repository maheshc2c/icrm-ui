import { HttpClient } from '@angular/common/http';
import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Authmodel } from '../models/authmodel';
import { isPlatformBrowser } from '@angular/common';

import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private baseUrl = `${environment.baseUrl}/auth`;
  private platformId = inject(PLATFORM_ID);

  constructor(private http: HttpClient) {}

  login(user: Authmodel): Observable<string> {
    return this.http.post<{ message: string } | string>(
      `${this.baseUrl}/login`,
      user
    ).pipe(
      map(res => {
        if (typeof res === 'object' && res !== null && res.message) {
          return res.message;
        }
        if (typeof res === 'string') {
          try {
            const parsed = JSON.parse(res);
            if (parsed && parsed.message) {
              return parsed.message;
            }
          } catch (_) {}
          return res;
        }
        return '';
      })
    );
  }

  // ✅ SAVE TOKEN (SSR SAFE)
  saveToken(token: string): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('token', token);
    }
  }

  // ✅ GET TOKEN
  getToken(): string | null {
    if (isPlatformBrowser(this.platformId)) {
      return localStorage.getItem('token');
    }
    return null;
  }

  // ✅ LOGOUT
  logout(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('token');
      localStorage.removeItem('role');
    }
  }
}

import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, shareReplay } from 'rxjs/operators';
import { AuthService } from './auth-service';
import { SuperAdminManageUser } from '../models/super-admin-mange-user-model';
 
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ManageUserService {
 
  private baseUrl = environment.baseUrl;
  private usersCache$: Observable<SuperAdminManageUser[]> | null = null;
 
  constructor(
    private http: HttpClient,
    private auth: AuthService
  ) { }
 
  // ================= COMMON AUTH HEADER =================
  private getAuthHeaders(): HttpHeaders {
    const token = this.auth.getToken();
 
    // Debug: Log token status
    console.log('Token exists:', !!token);
    console.log('Token value:', token ? token.substring(0, 20) + '...' : 'null');
 
    return token
      ? new HttpHeaders({
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      })
      : new HttpHeaders();
  }
 
  // ================= GET ALL USERS (CACHED) =================
  getUsers(): Observable<SuperAdminManageUser[]> {
    if (!this.usersCache$) {
      const headers = this.getAuthHeaders();
      this.usersCache$ = this.http
        .get<any>(`${this.baseUrl}/superadmin/view-adminuser?size=100000`, { headers })
        .pipe(
          map(res => {
            if (Array.isArray(res)) return res;
            if (res && Array.isArray(res.content)) return res.content;
            if (res && Array.isArray(res.data)) return res.data;
            return [];
          }),
          shareReplay(1)
        );
    }
    return this.usersCache$;
  }
 
  clearUsersCache(): void {
    this.usersCache$ = null;
  }
 
  // ================= GET USER BY ID =================
  getUserById(id: string): Observable<SuperAdminManageUser | undefined> {
    const numericId = parseInt(id, 10);
    return this.getUsers().pipe(
      map(users => users.find(u => u.id === numericId))
    );
  }
 
  // ================= CREATE USER =================
  createUser(user: SuperAdminManageUser): Observable<SuperAdminManageUser> {
    const headers = this.getAuthHeaders();
    return this.http.post<SuperAdminManageUser>(
      `${this.baseUrl}/user`,
      user,
      { headers }
    );
  }
 
  // ================= UPDATE USER =================
  updateUser(
    id: string,
    user: any
  ): Observable<any> {
    const headers = this.getAuthHeaders();
    return this.http.put<SuperAdminManageUser>(
      `${this.baseUrl}/user/${id}`,
      user,
      { headers }
    );
  }
 
  // ================= SEARCH USERS =================
  searchUsers(
    username?: any,
    companyName?: string,
    name?: string
  ): Observable<SuperAdminManageUser[]> {
    const payload: any = {
      pagination: { pageNumber: 0, pageSize: 100 }
    };
 
    if (typeof username === 'string' && !companyName && !name) {
      payload.name = username;
    } else if (typeof username === 'object' && username !== null) {
      if (username.username) payload.userName = username.username;
      if (username.companyName) payload.companyName = username.companyName;
      if (username.name) payload.name = username.name;
    } else {
      if (username) payload.userName = username;
      if (companyName) payload.companyName = companyName;
      if (name) payload.name = name;
    }
 
    const headers = this.getAuthHeaders();
    return this.http.post<any>(
      `${this.baseUrl}/user/search`,
      payload,
      { headers }
    ).pipe(
      map(res => {
        if (Array.isArray(res)) return res;
        if (res && Array.isArray(res.content)) return res.content;
        if (res && Array.isArray(res.data?.content)) return res.data.content;
        return [];
      })
    );
  }
 
  // ================= PROFILE =================
  getProfile(): Observable<Map<string, string>> {
    const headers = this.getAuthHeaders();
    return this.http.get<Map<string, string>>(
      `${this.baseUrl}/superadmin/profile-adminUser`,
      { headers }
    );
  }
 
  // ================= CHANGE PASSWORD =================
  changePassword(
    oldPassword: string,
    newPassword: string,
    confirmPassword: string
  ): Observable<string> {
    const headers = this.getAuthHeaders();
    return this.http.post<string>(
      `${this.baseUrl}/superadmin/change-password`,
      { oldPassword, newPassword, confirmPassword },
      { headers }
    );
  }
 
  // ================= DOWNLOAD EXCEL =================
  downloadManageUsersExcel(data: any[]): Observable<Blob> {
    const headers = this.getAuthHeaders().set(
      'Accept',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    return this.http.post(
      `${this.baseUrl}/user/download`,
      data,
      { responseType: 'blob', headers }
    );
  }
}
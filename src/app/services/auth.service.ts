import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, map, tap } from 'rxjs';
import { jwtDecode } from 'jwt-decode';
import { environment } from '../../environments/environment';



interface TokenPayload {
  id: string;
  role: string;
}

export interface UsersPage {
  users: Array<{
    firstName?: string;
    lastName?: string;
    email?: string;
    role?: string;
  }>;
  pagination: {
    limit: number;
    hasMore: boolean;
    nextCursor: string | null;
  };
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  // رابط الباك اند من environment
  private apiUrl = `${environment.apiUrl.replace(/\/$/, '')}/users`;

  private tokenSubject = new BehaviorSubject<string | null>(localStorage.getItem('token'));

  constructor(private http: HttpClient) {}

  register(formData: any): Observable<any> {
    const payload = {
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      password: formData.password
    };

    return this.http.post(`${this.apiUrl}/register`, payload).pipe(
      tap((res: any) => this.saveUserData(res.token, res.user))
    );
  }

  login(email: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, { email, password }).pipe(
      tap((res: any) => this.saveUserData(res.token, res.user))
    );
  }

  private saveUserData(token: string, userData: any) {
    try {
      const decoded: TokenPayload = jwtDecode(token);

      localStorage.setItem('token', token);
      localStorage.setItem('userId', decoded.id);
      localStorage.setItem('role', decoded.role);

      // حفظ بيانات المستخدم من الـ response مباشرة
      localStorage.setItem('firstName', userData.firstName || '');
      localStorage.setItem('lastName', userData.lastName || '');
      localStorage.setItem('email', userData.email || '');

      this.tokenSubject.next(token);
    } catch (err) {
      console.error('خطأ في فك التوكن:', err);
    }
  }

  get currentUser() {
    return {
      id: localStorage.getItem('userId'),
      firstName: localStorage.getItem('firstName'),
      lastName: localStorage.getItem('lastName'),
      email: localStorage.getItem('email'),
      role: localStorage.getItem('role'),
    };
  }

  getToken(): string | null {
    return this.tokenSubject.value;
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  logout() {
    localStorage.clear();
    this.tokenSubject.next(null);
  }
  getAllUsers(): Observable<any[]> {
    return this.http.get<any>(`${this.apiUrl}`, {
      params: { limit: 50 },
      headers: {
        Authorization: `Bearer ${this.getToken() || ''}`
      }
    }).pipe(
      map(response => response?.users ?? response?.data ?? response)
    );
  }

  getUsersPage(limit: number, cursor: string | null, search: string): Observable<UsersPage> {
    const params: Record<string, string> = { limit: String(limit) };
    if (cursor) params['cursor'] = cursor;
    if (search) params['search'] = search;

    return this.http.get<UsersPage>(this.apiUrl, {
      params,
      headers: {
        Authorization: `Bearer ${this.getToken() || ''}`
      }
    });
  }

}

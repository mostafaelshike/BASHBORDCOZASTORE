import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

export interface ProductPage<T = any> {
  data: T[];
  pagination: {
    limit: number;
    hasMore: boolean;
    nextCursor: string | null;
  };
}

export interface ProductPageRequest {
  limit: number;
  cursor?: string | null;
  category?: string;
  search?: string;
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  private apiUrl = `${environment.apiUrl.replace(/\/$/, '')}/products`;

  constructor(private http: HttpClient, private auth: AuthService) {}

  private getAuthHeaders(): HttpHeaders {
    const token = this.auth.getToken();
    if (!token) throw new Error('No token found. Please log in.');
    return new HttpHeaders({ Authorization: `Bearer ${token}` });
  }

  /** ======================= Products CRUD ======================= */
  createProduct(formData: FormData): Observable<any> {
    if (!formData.has('sectionType')) {
    }
    return this.http.post(this.apiUrl, formData, { headers: this.getAuthHeaders() }).pipe(
      catchError(err => {
        console.error('❌ Error creating product:', err);
        return throwError(() => err);
      })
    );
  }

  updateProduct(id: string, formData: FormData): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, formData, { headers: this.getAuthHeaders() }).pipe(
      catchError(err => throwError(() => err))
    );
  }

  deleteProduct(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`, { headers: this.getAuthHeaders() }).pipe(
      catchError(err => throwError(() => err))
    );
  }

  getAllProducts(): Observable<any[]> {
    return this.http.get<any>(this.apiUrl, { params: { limit: 50 } }).pipe(
      map(response => Array.isArray(response) ? response : response?.data ?? []),
      catchError(err => throwError(() => err))
    );
  }

  getProductPage(query: ProductPageRequest): Observable<ProductPage> {
    const params: Record<string, string> = { limit: String(query.limit) };
    if (query.cursor) params['cursor'] = query.cursor;
    if (query.category) params['category'] = query.category;
    if (query.search) params['q'] = query.search;

    return this.http.get<ProductPage>(this.apiUrl, { params }).pipe(
      catchError(err => throwError(() => err))
    );
  }

  getProductById(id: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/${id}`).pipe(
      catchError(err => throwError(() => err))
    );
  }
}

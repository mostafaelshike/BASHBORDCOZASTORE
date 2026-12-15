import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject, map, tap } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

// تعريف نوع المنتج في السلة
export interface CartItem {
  productId: string;
  quantity: number;
  size?: string;
  name: string;
  price: number;
  image: string;
}

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

// تعريف نوع الطلب
export interface Order {
  _id: string;
  items: CartItem[];
  status?: OrderStatus;
  total?: number;
  [key: string]: any;
}

@Injectable({ providedIn: 'root' })
export class OrderService {
  private apiUrl = `${environment.apiUrl.replace(/\/$/, '')}/orders`;

  private cartSubject = new BehaviorSubject<CartItem[]>([]);
  cart$ = this.cartSubject.asObservable();

  private cartCountSubject = new BehaviorSubject<number>(0);
  cartCount$ = this.cartCountSubject.asObservable();

  constructor(private http: HttpClient, private auth: AuthService) {}

  private getHeaders(): { headers: HttpHeaders } {
    const token = this.auth.getToken() || '';
    return {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      })
    };
  }

  /** ======================= Cart Management ======================= */
  setCart(items: CartItem[]): void {
    this.cartSubject.next(items);
    this.updateCartCount(items);
  }

  private updateCartCount(items: CartItem[]): void {
    const count = items.reduce((sum, i) => sum + (i.quantity || 0), 0);
    this.cartCountSubject.next(count);
  }

  private unwrapOrder(response: any): Order {
    return response?.order ?? response;
  }

  loadCartCount(): void {
    this.getCurrentOrder().subscribe({
      next: (order: Order) => this.setCart(order?.items || []),
      error: () => this.setCart([])
    });
  }

  getCurrentOrder(): Observable<Order> {
    return this.http.get<Order>(`${this.apiUrl}/my/current`, this.getHeaders()).pipe(
      tap(order => this.setCart(order.items || []))
    );
  }

  /** ======================= Cart Operations ======================= */
  addItemToCart(productId: string, quantity: number = 1, size: string = ''): Observable<Order> {
    return this.http.post<any>(`${this.apiUrl}/add-to-cart`, { productId, quantity, size }, this.getHeaders()).pipe(
      map(response => this.unwrapOrder(response)),
      tap(order => this.setCart(order.items || []))
    );
  }

  removeItemFromCart(productId: string): Observable<Order> {
    return this.http.delete<any>(`${this.apiUrl}/remove-from-cart/${productId}`, this.getHeaders()).pipe(
      map(response => this.unwrapOrder(response)),
      tap(order => this.setCart(order.items || []))
    );
  }

  updateProductQuantity(orderId: string, productId: string, quantity: number): Observable<Order> {
    return this.http.put<any>(`${this.apiUrl}/${orderId}/product/${productId}`, { quantity }, this.getHeaders()).pipe(
      map(response => this.unwrapOrder(response)),
      tap(order => this.setCart(order.items || []))
    );
  }

  updateCartItems(items: CartItem[]): Observable<Order> {
    return this.http.put<any>(`${this.apiUrl}/update-cart`, { items }, this.getHeaders()).pipe(
      map(response => this.unwrapOrder(response)),
      tap(order => this.setCart(order.items || items))
    );
  }

  confirmOrder(orderId: string, details: {
    fullName: string;
    phone: string;
    city: string;
    street: string;
    country: string;
    paymentMethod: 'cash' | 'card';
    notes?: string;
  }): Observable<Order> {
    return this.http.put<any>(`${this.apiUrl}/${orderId}/confirm`, details, this.getHeaders()).pipe(
      map(response => this.unwrapOrder(response))
    );
  }

  getMyOrders(): Observable<Order[]> {
    return this.http.get<any>(`${this.apiUrl}/my`, this.getHeaders()).pipe(
      map(response => response?.orders ?? response?.data ?? response)
    );
  }

  /** ======================= Admin Operations ======================= */
  getAllOrdersAdmin(): Observable<Order[]> {
    return this.http.get<any>(this.apiUrl, {
      ...this.getHeaders(),
      params: { limit: 50 }
    }).pipe(
      map(response => response?.orders ?? response?.data ?? response)
    );
  }

  updateOrderAdmin(orderId: string, updateData: Partial<Order>): Observable<Order> {
    return this.http.put<any>(`${this.apiUrl}/${orderId}/admin`, updateData, this.getHeaders()).pipe(
      map(response => this.unwrapOrder(response))
    );
  }
}

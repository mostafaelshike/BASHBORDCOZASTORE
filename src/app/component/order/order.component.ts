import { Component, HostListener, OnInit } from '@angular/core';
import { OrderService, Order, OrderStatus } from '../../services/order.service';
import { CommonModule } from '@angular/common';
import { DialogService } from '../../services/dialog.service';
import { NotificationService } from '../../services/notification.service';
import { LoadingShimmerComponent } from '../shared/loading-shimmer/loading-shimmer.component';
import { PaginationComponent } from '../shared/pagination/pagination.component';

type OrderFilter = 'all' | OrderStatus;
type OrderSort = 'newest' | 'oldest' | 'highest' | 'lowest';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, LoadingShimmerComponent, PaginationComponent],
  templateUrl: './order.component.html'
})
export class OrderComponent implements OnInit {
  orders: Order[] = [];
  selectedOrder: Order | null = null;
  loading = true;
  loadError = false;
  updatingId: string | null = null;
  openMobileMenuId: string | null = null;

  searchTerm = '';
  statusFilter: OrderFilter = 'all';
  sortBy: OrderSort = 'newest';
  pageIndex = 0;
  pageSize = 10;

  readonly flowSteps: OrderStatus[] = ['pending', 'processing', 'shipped', 'delivered'];

  constructor(
    private orderService: OrderService,
    private dialogService: DialogService,
    private notifications: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  get filteredOrders(): Order[] {
    const term = this.searchTerm.trim().toLowerCase();
    const filtered = this.orders.filter(order => {
      const statusMatches = this.statusFilter === 'all' || order.status?.toLowerCase() === this.statusFilter;
      if (!statusMatches) return false;
      if (!term) return true;

      const idMatch = order._id?.toLowerCase().includes(term);
      const emailMatch = String(order['user']?.email || '').toLowerCase().includes(term);
      const itemMatch = (order.items || []).some(item => String(item.name || '').toLowerCase().includes(term));
      return Boolean(idMatch || emailMatch || itemMatch);
    });

    return [...filtered].sort((a, b) => {
      if (this.sortBy === 'highest') return Number(b.total || 0) - Number(a.total || 0);
      if (this.sortBy === 'lowest') return Number(a.total || 0) - Number(b.total || 0);
      const timeA = new Date(a['createdAt'] || 0).getTime();
      const timeB = new Date(b['createdAt'] || 0).getTime();
      return this.sortBy === 'oldest' ? timeA - timeB : timeB - timeA;
    });
  }

  get paginatedOrders(): Order[] {
    const start = this.pageIndex * this.pageSize;
    return this.filteredOrders.slice(start, start + this.pageSize);
  }

  loadOrders(): void {
    this.loading = true;
    this.loadError = false;
    this.orderService.getAllOrdersAdmin().subscribe({
      next: orders => {
        this.orders = orders || [];
        this.loading = false;
        this.clampPageIndex();
      },
      error: (err) => {
        this.loading = false;
        this.loadError = true;
        console.error('Error fetching orders:', err);
        this.notifications.error('Orders error', 'Unable to load orders at the moment.');
      }
    });
  }

  onSearchChange(value: string): void {
    this.searchTerm = value;
    this.pageIndex = 0;
  }

  onStatusFilterChange(filter: OrderFilter): void {
    this.statusFilter = filter;
    this.pageIndex = 0;
  }

  onSortChange(sort: string): void {
    this.sortBy = (sort as OrderSort) || 'newest';
    this.pageIndex = 0;
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.statusFilter = 'all';
    this.pageIndex = 0;
  }

  onPageChange(page: number): void {
    this.pageIndex = page;
  }

  onPageSizeChange(size: number): void {
    this.pageSize = size;
    this.pageIndex = 0;
  }

  previousPage(): void {
    if (this.pageIndex > 0) this.pageIndex -= 1;
  }

  nextPage(): void {
    const maxPage = Math.max(0, Math.ceil(this.filteredOrders.length / this.pageSize) - 1);
    if (this.pageIndex < maxPage) this.pageIndex += 1;
  }

  viewOrder(order: Order): void {
    this.selectedOrder = order;
    this.openMobileMenuId = null;
  }

  closeOrderModal(): void {
    this.selectedOrder = null;
  }

  toggleMobileMenu(orderId: string | undefined, event: Event): void {
    event.stopPropagation();
    if (!orderId) return;
    this.openMobileMenuId = this.openMobileMenuId === orderId ? null : orderId;
  }

  @HostListener('document:click')
  onDocumentClick(): void {
    this.openMobileMenuId = null;
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.openMobileMenuId = null;
    if (this.selectedOrder) {
      this.closeOrderModal();
    }
  }

  getPendingCount(): number {
    return this.getStatusCount('pending');
  }

  getStatusCount(status: OrderStatus): number {
    return this.orders.filter(order => order.status?.toLowerCase() === status).length;
  }

  getStepState(current: OrderStatus | undefined, step: OrderStatus): 'done' | 'active' | 'pending' {
    if (!current || current === 'cancelled') return 'pending';
    const currentIdx = this.flowSteps.indexOf(current);
    const stepIdx = this.flowSteps.indexOf(step);
    if (stepIdx < currentIdx) return 'done';
    if (stepIdx === currentIdx) return 'active';
    return 'pending';
  }

  async updateStatus(order: Order, newStatus: OrderStatus): Promise<void> {
    if (!order._id || !this.canTransition(order.status, newStatus)) return;
    this.openMobileMenuId = null;

    if (newStatus === 'cancelled') {
      const confirmed = await this.dialogService.confirm(
        'إلغاء الطلب',
        `هل أنت متأكد من إلغاء الطلب #${order._id.slice(-6)}؟ لا يمكن التراجع عن هذا الإجراء.`,
        'تأكيد الإلغاء',
        'تراجع',
        'danger'
      );
      if (!confirmed) return;
    }

    this.updatingId = order._id;
    this.orderService.updateOrderAdmin(order._id, { status: newStatus }).subscribe({
      next: updatedOrder => {
        this.updatingId = null;
        this.orders = this.orders.map(current =>
          current._id === updatedOrder._id ? updatedOrder : current
        );
        if (this.selectedOrder?._id === updatedOrder._id) {
          this.selectedOrder = updatedOrder;
        }
        this.notifications.success('Order updated', `Order status changed to ${newStatus}.`);
      },
      error: err => {
        this.updatingId = null;
        console.error('Error updating order status:', err);
        this.notifications.error(
          'Order update failed',
          err?.error?.message || 'Unable to update the order status.'
        );
      }
    });
  }

  canTransition(current: OrderStatus | undefined, next: OrderStatus): boolean {
    const transitions: Record<OrderStatus, OrderStatus[]> = {
      pending: ['processing', 'cancelled'],
      processing: ['shipped', 'cancelled'],
      shipped: ['delivered'],
      delivered: [],
      cancelled: []
    };
    return !!current && transitions[current].includes(next);
  }

  getStatusLabel(status: string | undefined): string {
    const labels: Record<OrderStatus, string> = {
      pending: 'قيد الانتظار',
      processing: 'قيد المعالجة',
      shipped: 'تم الشحن',
      delivered: 'تم التسليم',
      cancelled: 'ملغي'
    };
    return status && status in labels ? labels[status as OrderStatus] : 'غير محدد';
  }

  private clampPageIndex(): void {
    const maxPage = Math.max(0, Math.ceil(this.filteredOrders.length / this.pageSize) - 1);
    if (this.pageIndex > maxPage) {
      this.pageIndex = maxPage;
    }
  }
}

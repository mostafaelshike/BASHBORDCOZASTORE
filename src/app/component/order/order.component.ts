import { Component, OnInit } from '@angular/core';
import { OrderService, Order } from '../../services/order.service';
import { CommonModule } from '@angular/common';
import { DialogService } from '../../services/dialog.service';
import { NotificationService } from '../../services/notification.service';
import { LoadingShimmerComponent } from '../shared/loading-shimmer/loading-shimmer.component';

declare var bootstrap: any;

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, LoadingShimmerComponent],
  templateUrl: './order.component.html',
  styleUrls: ['./order.component.css']
})
export class OrderComponent implements OnInit {
  orders: Order[] = [];
  selectedOrder: Order | null = null;
  loading = true;
  private modalInstance: any;

  constructor(
    private orderService: OrderService,
    private dialogService: DialogService,
    private notifications: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders() {
    this.loading = true;
    // تم التعديل هنا لاستخدام دالة طلبات المستخدم العادي بدلاً من الأدمن لتجنب خطأ 403
    this.orderService.getMyOrders().subscribe({
      next: (res: any) => {
        this.orders = res.orders || res;
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        console.error('Error fetching orders:', err);
        this.notifications.error('Orders error', 'Unable to load orders at the moment.');
      }
    });
  }

  viewOrder(order: Order) {
    this.selectedOrder = order;
    const modalEl = document.getElementById('orderModal');
    if (modalEl) {
      this.modalInstance = new bootstrap.Modal(modalEl);
      this.modalInstance.show();
    }
  }

  // ملاحظة: بما أن هذه صفحة مستخدم عادي، غالباً لن يحتاج لتعديل الحالة بنفسه،
  // ولكن إذا كنت تريد إبقاء الدوال المساعدة الأخرى فلا مشكلة.
  
  getPendingCount(): number {
    if (!this.orders) return 0;
    return this.orders.filter(order => order.status?.toLowerCase() === 'pending').length;
  }

 
  // أضف هذه الدالة لتجنب خطأ عدم توفر دالة updateStatus
  updateStatus(order: any, newStatus: string) {
    // إذا كنت تريد تمكين المستخدم من إلغاء طلبه مثلاً، يمكنك إضافة المنطق هنا، أو تركها فارغة مؤقتاً لتجنب خطأ البناء
  }

  getStatusLabel(status: string | undefined): string {
    if (!status) return 'Unknown';
    return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
  }
}
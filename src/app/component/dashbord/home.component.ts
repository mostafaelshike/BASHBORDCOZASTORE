import { Component, AfterViewInit, PLATFORM_ID, Inject, OnInit, OnDestroy } from '@angular/core';
import { isPlatformBrowser, CommonModule, NgFor, NgClass } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Chart, registerables } from 'chart.js';
import { ProductService } from '../../services/product.service';
import { OrderService, Order } from '../../services/order.service';
import { NotificationService } from '../../services/notification.service';
import { forkJoin } from 'rxjs';
import { LoadingShimmerComponent } from '../shared/loading-shimmer/loading-shimmer.component';

Chart.register(...registerables);

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, NgFor, NgClass, RouterLink, LoadingShimmerComponent],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit, AfterViewInit, OnDestroy {
  cards: Array<{ title: string; value: string; icon: string; tone: string; subtitle: string; loadingSubtitle?: string; route?: string }> = [
    { title: 'Confirmed Revenue', value: '', icon: 'bi bi-wallet2', tone: '', subtitle: 'Confirmed orders', loadingSubtitle: 'Confirmed orders', route: '/order' },
    { title: 'Active Products', value: '', icon: 'bi bi-box-seam', tone: 'mint', subtitle: 'Live store catalog', route: '/product' },
    { title: 'Total Orders', value: '', icon: 'bi bi-receipt', tone: 'info', subtitle: 'All recorded orders', route: '/order' },
    { title: 'Pending Orders', value: '', icon: 'bi bi-hourglass-split', tone: 'warning', subtitle: 'Awaiting fulfillment', route: '/order' }
  ];
  recentOrders: Array<{ customer: string; product: string; status: string; amount: string; date: string }> = [];
  recentActivity: Array<{ user: string; action: string; time: string; type: string }> = [];

  loading = true;
  apiStatus: 'loading' | 'connected' | 'error' = 'loading';
  currentTime = '';
  totalConfirmedPayments = 0;
  private timer: ReturnType<typeof setInterval> | null = null;
  private salesChartInstance: Chart | null = null;
  private revenueChartInstance: Chart | null = null;
  private monthLabels: string[] = [];
  private monthlyRevenue: number[] = [];
  private paymentLabels = ['Cash', 'Card'];
  private paymentCounts = [0, 0];

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private productService: ProductService,
    private orderService: OrderService,
    private notifications: NotificationService
  ) {}

  ngOnInit(): void {
    this.updateClock();
    if (isPlatformBrowser(this.platformId)) {
      this.timer = setInterval(() => this.updateClock(), 1000);
    }
    this.loadDashboardData();
  }

  ngAfterViewInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      setTimeout(() => {
        this.initSalesChart();
        this.initRevenueChart();
      }, 80);
    }
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
    if (this.salesChartInstance) this.salesChartInstance.destroy();
    if (this.revenueChartInstance) this.revenueChartInstance.destroy();
  }

  private updateClock(): void {
    const now = new Date();
    this.currentTime = now.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  }

  loadDashboardData(): void {
    this.loading = true;
    this.apiStatus = 'loading';

    forkJoin({
      products: this.productService.getAllProducts(),
      orders: this.orderService.getAllOrdersAdmin()
    }).subscribe({
      next: ({ products, orders }) => {
        this.setDashboardData(products, orders);
        this.apiStatus = 'connected';
        this.loading = false;
        this.updateCharts();
      },
      error: (error) => {
        console.error('Error loading dashboard data:', error);
        this.apiStatus = 'error';
        this.notifications.error('Gateway Error', 'Failed to synchronize with enterprise cluster endpoints.');
        this.loading = false;
      }
    });
  }

  getCustomerInitial(email: string): string {
    return (email?.trim().charAt(0) || 'C').toUpperCase();
  }

  private setDashboardData(products: any[], orders: Order[]): void {
    const confirmedOrders = orders.filter(order =>
      order.status !== 'pending' && order.status !== 'cancelled'
    );
    const revenue = confirmedOrders.reduce((sum, order) => sum + Number(order.total || 0), 0);
    const pendingOrders = orders.filter(order => order.status === 'pending').length;

    this.cards = [
      {
        title: 'Confirmed Revenue',
        value: `EGP ${revenue.toLocaleString()}`,
        icon: 'bi bi-wallet2',
        tone: '',
        subtitle: `${confirmedOrders.length} confirmed orders`,
        loadingSubtitle: 'Confirmed orders',
        route: '/order'
      },
      {
        title: 'Active Products',
        value: String(products.length),
        icon: 'bi bi-box-seam',
        tone: 'mint',
        subtitle: 'Live store catalog',
        route: '/product'
      },
      {
        title: 'Total Orders',
        value: String(orders.length),
        icon: 'bi bi-receipt',
        tone: 'info',
        subtitle: 'All recorded orders',
        route: '/order'
      },
      {
        title: 'Pending Orders',
        value: String(pendingOrders),
        icon: 'bi bi-hourglass-split',
        tone: 'warning',
        subtitle: 'Awaiting fulfillment',
        route: '/order'
      }
    ];

    const newestOrders = [...orders].sort((a, b) =>
      new Date(b['createdAt'] || 0).getTime() - new Date(a['createdAt'] || 0).getTime()
    );
    this.recentOrders = newestOrders.slice(0, 5).map(order => ({
      customer: order['user']?.email || 'Customer',
      product: order.items?.map(item => item.name).filter(Boolean).join(', ') || 'No items',
      status: order.status || 'pending',
      amount: `EGP ${Number(order.total || 0).toLocaleString()}`,
      date: order['createdAt'] ? new Date(order['createdAt']).toLocaleDateString() : ''
    }));

    this.recentActivity = newestOrders.slice(0, 4).map(order => ({
      user: order['user']?.email || 'Customer',
      action: `Order status: ${order.status || 'pending'}`,
      time: order['updatedAt'] ? new Date(order['updatedAt']).toLocaleString() : '',
      type: order.status === 'cancelled' ? 'warning' : 'success'
    }));

    this.updateChartData(confirmedOrders);
  }

  private updateChartData(orders: Order[]): void {
    const months = Array.from({ length: 6 }, (_, index) => {
      const date = new Date();
      date.setDate(1);
      date.setMonth(date.getMonth() - (5 - index));
      return {
        key: `${date.getFullYear()}-${date.getMonth()}`,
        label: date.toLocaleDateString('en-US', { month: 'short' }),
        revenue: 0
      };
    });
    const monthMap = new Map(months.map(month => [month.key, month]));

    for (const order of orders) {
      const createdAt = order['createdAt'];
      if (!createdAt) continue;
      const date = new Date(createdAt);
      if (Number.isNaN(date.getTime())) continue;
      const month = monthMap.get(`${date.getFullYear()}-${date.getMonth()}`);
      if (month) month.revenue += Number(order.total || 0);
    }

    this.monthLabels = months.map(month => month.label);
    this.monthlyRevenue = months.map(month => month.revenue);
    const cashCount = orders.filter(order => order['payment']?.method === 'cash').length;
    const cardCount = orders.filter(order => order['payment']?.method === 'card').length;
    this.paymentCounts = [cashCount, cardCount];
    this.totalConfirmedPayments = cashCount + cardCount;
  }

  private updateCharts(): void {
    if (this.salesChartInstance) {
      this.salesChartInstance.data.labels = this.monthLabels;
      this.salesChartInstance.data.datasets[0].data = this.monthlyRevenue;
      this.salesChartInstance.update();
    }
    if (this.revenueChartInstance) {
      this.revenueChartInstance.data.datasets[0].data = this.paymentCounts;
      this.revenueChartInstance.update();
    }
  }

  private initSalesChart(): void {
    const canvas = document.getElementById('salesChart') as HTMLCanvasElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (this.salesChartInstance) this.salesChartInstance.destroy();

    const gradient = ctx.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, 'rgba(16, 185, 129, 0.28)');
    gradient.addColorStop(1, 'rgba(16, 185, 129, 0.0)');

    this.salesChartInstance = new Chart(ctx, {
      type: 'line',
      data: {
        labels: this.monthLabels,
        datasets: [{
          label: 'Revenue (EGP)',
          data: this.monthlyRevenue,
          fill: true,
          borderColor: '#087d59',
          backgroundColor: gradient,
          tension: 0.38,
          borderWidth: 2.75,
          pointRadius: 4,
          pointBackgroundColor: '#ffffff',
          pointBorderColor: '#087d59',
          pointBorderWidth: 2,
          pointHoverRadius: 6,
          pointHoverBackgroundColor: '#10b981'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#142b21',
            titleColor: '#a7f3d0',
            bodyColor: '#ffffff',
            padding: 12,
            cornerRadius: 10,
            displayColors: false
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            border: { display: false },
            grid: { color: '#edf2ee' },
            ticks: { color: '#7a8981', font: { family: 'inherit', size: 11 } }
          },
          x: {
            border: { display: false },
            grid: { display: false },
            ticks: { color: '#7a8981', font: { family: 'inherit', size: 11 } }
          }
        }
      }
    });
  }

  private initRevenueChart(): void {
    const canvas = document.getElementById('revenueChart') as HTMLCanvasElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (this.revenueChartInstance) this.revenueChartInstance.destroy();

    this.revenueChartInstance = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: this.paymentLabels,
        datasets: [{
          data: this.paymentCounts,
          backgroundColor: ['#087d59', '#34d399', '#23769f'],
          borderColor: '#ffffff',
          borderWidth: 3,
          hoverOffset: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '72%',
        plugins: {
          tooltip: {
            backgroundColor: '#142b21',
            padding: 10,
            cornerRadius: 10
          },
          legend: {
            position: 'bottom',
            labels: {
              usePointStyle: true,
              pointStyle: 'circle',
              padding: 18,
              color: '#465d50',
              font: { size: 12, weight: 600 }
            }
          }
        }
      }
    });
  }
}

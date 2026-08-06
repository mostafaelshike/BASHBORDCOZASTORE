import { Component, AfterViewInit, PLATFORM_ID, Inject, OnInit, OnDestroy } from '@angular/core';
import { isPlatformBrowser, CommonModule, NgFor, NgClass } from '@angular/common';
import { Chart, registerables } from 'chart.js';
import { ProductService } from '../../services/product.service';
import { OrderService } from '../../services/order.service';
import { AuthService } from '../../services/auth.service';
import { NotificationService } from '../../services/notification.service';

Chart.register(...registerables);

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, NgFor, NgClass],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit, AfterViewInit, OnDestroy {
  cards: Array<{ title: string; value: string; icon: string; change: string; isPositive: boolean }> = [];
  recentOrders: Array<{ customer: string; product: string; status: string; amount: string; date: string }> = [];
  recentActivity: Array<{ user: string; action: string; time: string; type: string }> = [];
  
  loading = true;
  currentTime = '';
  private timer: any;
  private salesChartInstance: Chart | null = null;
  private revenueChartInstance: Chart | null = null;

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private productService: ProductService,
    private orderService: OrderService,
    private authService: AuthService,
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
      }, 100);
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
      weekday: 'short', month: 'short', day: 'numeric', 
      hour: '2-digit', minute: '2-digit', second: '2-digit' 
    });
  }

  loadDashboardData(): void {
    this.loading = true;

    this.productService.getAllProducts().subscribe({
      next: (products) => {
        const totalProducts = products?.length || 0;
        const revenue = products?.reduce((sum: number, item: any) => sum + Number(item.price || 0), 0) || 0;
        
        this.cards = [
          { title: 'Total Revenue', value: '99%', icon: 'bi bi-wallet2', change: '+14.2%', isPositive: true },
          { title: 'Active Products', value: `99%`, icon: 'bi bi-box-seam', change: '+5.1%', isPositive: true },
          { title: 'System Access', value: `99%`, icon: 'bi bi-shield-check', change: 'Secure', isPositive: true },
          { title: 'Server Status', value: '99.9%', icon: 'bi bi-cpu', change: 'Optimal', isPositive: true },
        ];

        this.recentOrders = (products || []).slice(0, 5).map((product: any, index: number) => ({
          customer: index % 2 === 0 ? 'Enterprise Client' : 'Verified Buyer',
          product: product.name,
          status: index === 0 ? 'Completed' : index === 1 ? 'Processing' : 'Available',
          amount: `$${Number(product.price || 0).toLocaleString()}`,
          date: 'Today, 2:45 PM'
        }));

        this.recentActivity = [
          { user: 'Security Core', action: 'SSL Certificate verified successfully', time: '2 mins ago', type: 'success' },
          { user: 'Database API', action: 'Synchronized inventory nodes', time: '10 mins ago', type: 'info' },
          { user: 'Admin User', action: 'Exported monthly analytics report', time: '45 mins ago', type: 'primary' },
          { user: 'Payment Gateway', action: 'Stripe webhook listener active', time: '1 hour ago', type: 'success' },
        ];

        this.loading = false;
      },
      error: () => {
        this.notifications.error('Gateway Error', 'Failed to synchronize with enterprise cluster endpoints.');
        this.loading = false;
      }
    });
  }

  private initSalesChart() {
    const canvas = document.getElementById('salesChart') as HTMLCanvasElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (this.salesChartInstance) this.salesChartInstance.destroy();

    const gradient = ctx.createLinearGradient(0, 0, 0, 320);
    gradient.addColorStop(0, 'rgba(99, 102, 241, 0.4)');
    gradient.addColorStop(1, 'rgba(99, 102, 241, 0.0)');

    this.salesChartInstance = new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'],
        datasets: [{
          label: 'Net Volume',
          data: [1200, 1900, 2400, 2100, 3200, 3800, 4300, 5100],
          fill: true,
          borderColor: '#818cf8',
          backgroundColor: gradient,
          tension: 0.4,
          borderWidth: 3,
          pointRadius: 4,
          pointBackgroundColor: '#ffffff',
          pointBorderColor: '#818cf8',
          pointHoverRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8', font: { family: 'inherit' } } },
          x: { grid: { display: false }, ticks: { color: '#94a3b8', font: { family: 'inherit' } } }
        }
      }
    });
  }

  private initRevenueChart() {
    const canvas = document.getElementById('revenueChart') as HTMLCanvasElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (this.revenueChartInstance) this.revenueChartInstance.destroy();

    this.revenueChartInstance = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Direct Sales', 'Enterprise', 'Partnerships'],
        datasets: [{
          data: [55, 30, 15],
          backgroundColor: ['#6366f1', '#38bdf8', '#a855f7'],
          borderWidth: 0,
          hoverOffset: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '75%',
        plugins: {
          legend: { position: 'bottom', labels: { usePointStyle: true, padding: 20, color: '#94a3b8', font: { size: 12 } } }
        }
      }
    });
  }
}
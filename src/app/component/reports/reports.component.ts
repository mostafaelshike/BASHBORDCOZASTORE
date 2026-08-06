import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container-fluid py-3" style="background-color: #F0FDF4; min-height: 100vh;">
      <div class="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <h2 class="mb-1 fw-bold" style="color: #047857;">Reports</h2>
          <p class="text-muted mb-0">Keep an eye on growth, stock, and campaign performance.</p>
        </div>
        <span class="badge px-3 py-2 text-white fw-bold" style="background-color: #10B981;">Live insights</span>
      </div>

      <div class="row g-4 mb-4">
        <div class="col-12 col-md-4" *ngFor="let stat of stats">
          <div class="glass-card p-4 h-100 bg-white shadow-sm border-0 rounded-4">
            <p class="text-uppercase small text-secondary mb-2 fw-semibold">{{ stat.label }}</p>
            <h3 class="fw-bold mb-1" style="color: #047857;">{{ stat.value }}</h3>
            <small style="color: #10B981;" class="fw-semibold">{{ stat.change }}</small>
          </div>
        </div>
      </div>

      <div class="row g-4">
        <div class="col-12 col-lg-8">
          <div class="glass-card p-4 bg-white shadow-sm border-0 rounded-4">
            <h5 class="fw-bold mb-3" style="color: #047857;">Performance trend</h5>
            <div class="chart-placeholder">
              <div class="bar" *ngFor="let height of [45, 70, 60, 82, 90, 76]"></div>
            </div>
          </div>
        </div>
        <div class="col-12 col-lg-4">
          <div class="glass-card p-4 bg-white shadow-sm border-0 rounded-4">
            <h5 class="fw-bold mb-3" style="color: #047857;">Highlights</h5>
            <ul class="list-unstyled mb-0">
              <li class="mb-3" style="color: #10B981;"><i class="bi bi-check-circle-fill me-2" style="color: #10B981;"></i>Orders increased by 18%</li>
              <li class="mb-3"  style="color: #10B981;"><i class="bi bi-check-circle-fill me-2" style="color: #10B981;"></i>Best-selling category is accessories</li>
              <li  style="color: #10B981;"><i class="bi bi-check-circle-fill me-2" style="color: #10B981;"></i>Inventory sync is healthy</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    '.glass-card { border-radius: 20px; transition: transform 0.2s ease; }',
    '.chart-placeholder { display: flex; align-items: flex-end; gap: 0.7rem; min-height: 180px; padding-top: 0.8rem; }',
    '.bar { flex: 1; border-radius: 999px 999px 0 0; background: linear-gradient(180deg, #34D399, #047857); }',
    '.bar:nth-child(1) { height: 45px; }',
    '.bar:nth-child(2) { height: 70px; }',
    '.bar:nth-child(3) { height: 60px; }',
    '.bar:nth-child(4) { height: 82px; }',
    '.bar:nth-child(5) { height: 90px; }',
    '.bar:nth-child(6) { height: 76px; }'
  ]
})
export class ReportsComponent {
  stats = [
    { label: 'Revenue', value: '$24.8k', change: '+12.4% vs last month' },
    { label: 'Orders', value: '184', change: '+8.2% this week' },
    { label: 'Returning users', value: '62%', change: '+3.7% stable' }
  ];
}
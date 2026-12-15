import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

type ReportPeriod = '7d' | '30d' | '6m';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule],
  template: `
    <main class="cz-page reports-page" dir="rtl">
      <header class="cz-page-header">
        <div>
          <span class="cz-kicker"><i class="bi bi-graph-up-arrow"></i> نظرة عامة</span>
          <h1 class="cz-page-title">التقارير والتحليلات</h1>
          <p class="cz-page-subtitle">تابع مؤشرات المتجر واكتشف أبرز التغيّرات في الأداء.</p>
        </div>

        <div class="cz-segmented period-tabs" role="tablist" aria-label="الفترة الزمنية">
          <button
            type="button"
            role="tab"
            [class.active]="period === '7d'"
            [attr.aria-selected]="period === '7d'"
            (click)="setPeriod('7d')">
            7 أيام
          </button>
          <button
            type="button"
            role="tab"
            [class.active]="period === '30d'"
            [attr.aria-selected]="period === '30d'"
            (click)="setPeriod('30d')">
            30 يومًا
          </button>
          <button
            type="button"
            role="tab"
            [class.active]="period === '6m'"
            [attr.aria-selected]="period === '6m'"
            (click)="setPeriod('6m')">
            6 أشهر
          </button>
        </div>
      </header>

      <div class="reports-notice">
        <i class="bi bi-info-circle-fill"></i>
        <span>الأرقام والرسوم في هذه الصفحة توضيحية حاليًا وليست بيانات مباشرة من المتجر.</span>
      </div>

      <section class="cz-stat-grid" aria-label="ملخص الأداء">
        <article class="cz-stat-card report-kpi" *ngFor="let stat of activeStats">
          <span class="cz-stat-icon" [ngClass]="stat.tone"><i [class]="stat.icon"></i></span>
          <div class="cz-stat-body">
            <span class="cz-stat-label">{{ stat.label }}</span>
            <strong class="cz-stat-value">{{ stat.value }}</strong>
            <span class="cz-stat-meta">{{ stat.caption }}</span>
          </div>
          <span class="cz-badge success">
            <i class="bi bi-arrow-up-right"></i> {{ stat.change }}
          </span>
        </article>
      </section>

      <section class="reports-content">
        <article class="cz-panel">
          <header class="cz-panel-header">
            <div>
              <h2 class="cz-panel-title">اتجاه المبيعات</h2>
              <p class="cz-panel-subtitle">تطور الأداء خلال الفترة المختارة</p>
            </div>
            <span class="chart-legend"><i></i> إجمالي المبيعات</span>
          </header>
          <div class="report-panel-body">
            <div class="chart-area" role="img" aria-label="رسم توضيحي لاتجاه المبيعات">
              <div class="chart-guides"><span></span><span></span><span></span><span></span></div>
              <div class="chart-columns">
                <div class="chart-column" *ngFor="let month of activeMonths">
                  <span class="bar-value">{{ month.value }}%</span>
                  <span class="chart-bar" [style.height.%]="month.value"></span>
                  <span class="chart-month">{{ month.label }}</span>
                </div>
              </div>
            </div>
            <footer class="chart-footer">
              <i class="bi bi-lightbulb"></i>
              <span>استخدم هذا القسم لمقارنة أداء المتجر بعد ربط مصدر البيانات.</span>
            </footer>
          </div>
        </article>

        <aside class="cz-panel">
          <header class="cz-panel-header">
            <div>
              <h2 class="cz-panel-title">أبرز المؤشرات</h2>
              <p class="cz-panel-subtitle">ملخص الأداء والملاحظات</p>
            </div>
            <span class="highlight-icon"><i class="bi bi-stars"></i></span>
          </header>
          <div class="report-panel-body">
            <ul class="highlights-list">
              <li *ngFor="let highlight of highlights">
                <span class="highlight-check"><i class="bi bi-check2"></i></span>
                <div><strong>{{ highlight.title }}</strong><span>{{ highlight.detail }}</span></div>
              </li>
            </ul>
            <div class="highlights-note">
              <i class="bi bi-info-circle"></i>
              <span>الملاحظات أعلاه أمثلة توضيحية.</span>
            </div>
          </div>
        </aside>
      </section>
    </main>
  `,
  styles: [
    ':host { display: block; color: var(--ink-800, #1d3429); }',
    '.period-tabs button { padding: 0 14px; }',
    `.reports-notice {
      display: flex; align-items: center; gap: 10px; margin-bottom: 20px; padding: 12px 16px;
      border: 1px solid var(--success-border, #cde8d7); border-radius: 12px; background: var(--success-bg, #eaf6ef);
      color: var(--brand-700, #066747); font-size: 0.8rem; font-weight: 600;
    }`,
    '.report-kpi { align-items: flex-start; }',
    '.reports-content { display: grid; grid-template-columns: minmax(0, 1.75fr) minmax(280px, 1fr); gap: 18px; }',
    '.report-panel-body { padding: 20px 22px; }',
    '.chart-legend { display: inline-flex; align-items: center; gap: 7px; color: var(--ink-500); font-size: 0.74rem; font-weight: 650; }',
    '.chart-legend i { width: 9px; height: 9px; border-radius: 50%; background: var(--brand-500, #10b981); }',
    '.chart-area { position: relative; height: 235px; display: flex; align-items: stretch; padding-top: 22px; }',
    '.chart-guides { position: absolute; inset: 22px 0 28px; display: flex; flex-direction: column; justify-content: space-between; }',
    '.chart-guides span { border-top: 1px dashed var(--border-subtle, #e6ede8); }',
    '.chart-columns { position: relative; z-index: 1; width: 100%; display: flex; align-items: flex-end; justify-content: space-around; gap: 12px; padding: 0 10px; }',
    '.chart-column { height: 100%; flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 6px; }',
    '.bar-value { opacity: 0; color: var(--brand-700); font-size: 0.68rem; font-weight: 800; transform: translateY(4px); transition: opacity 0.16s ease, transform 0.16s ease; }',
    '.chart-column:hover .bar-value { opacity: 1; transform: translateY(0); }',
    `.chart-bar {
      width: min(44px, 68%); min-height: 18px; border-radius: 10px 10px 4px 4px;
      background: linear-gradient(180deg, #34d399, #087d59);
      box-shadow: 0 6px 14px rgba(8, 125, 89, 0.16); transition: height 0.35s var(--ease-out, ease), filter 0.16s ease;
    }`,
    '.chart-column:hover .chart-bar { filter: brightness(1.06); }',
    '.chart-month { color: var(--ink-400); font-size: 0.72rem; font-weight: 600; }',
    '.chart-footer { display: flex; align-items: center; gap: 7px; margin-top: 14px; padding-top: 12px; border-top: 1px solid #f0f4f1; color: var(--ink-400); font-size: 0.74rem; }',
    '.chart-footer i { color: var(--brand-600); }',
    '.highlight-icon { width: 36px; height: 36px; display: grid; place-items: center; border-radius: 11px; background: var(--indigo-bg, #f1f2ff); color: var(--indigo-600, #545eaf); }',
    '.highlights-list { display: flex; flex-direction: column; gap: 16px; margin: 0 0 18px; padding: 0; list-style: none; }',
    '.highlights-list li { display: flex; align-items: flex-start; gap: 10px; }',
    '.highlight-check { width: 26px; height: 26px; display: grid; flex: 0 0 auto; place-items: center; border-radius: 8px; background: var(--success-bg); color: var(--brand-600); font-size: 0.85rem; }',
    '.highlights-list li div { display: flex; flex-direction: column; gap: 3px; }',
    '.highlights-list strong { color: var(--ink-900); font-size: 0.82rem; font-weight: 750; }',
    '.highlights-list li div span { color: var(--ink-400); font-size: 0.74rem; line-height: 1.5; }',
    '.highlights-note { display: flex; align-items: center; gap: 7px; padding: 10px 12px; border-radius: 10px; background: var(--bg-subtle); color: var(--ink-400); font-size: 0.72rem; }',
    '.highlights-note i { color: var(--brand-600); }',
    '@media (max-width: 920px) { .reports-content { grid-template-columns: 1fr; } }'
  ]
})
export class ReportsComponent {
  period: ReportPeriod = '30d';

  private readonly periodStats: Record<ReportPeriod, Array<{ label: string; value: string; change: string; caption: string; icon: string; tone: string }>> = {
    '7d': [
      { label: 'الإيرادات', value: '$6.4k', change: '+9.1%', caption: 'مقارنة بالأسبوع السابق', icon: 'bi bi-currency-dollar', tone: '' },
      { label: 'الطلبات', value: '52', change: '+5.4%', caption: 'خلال آخر 7 أيام', icon: 'bi bi-bag-check', tone: 'indigo' },
      { label: 'العملاء العائدون', value: '58%', change: '+2.1%', caption: 'معدل عودة العملاء', icon: 'bi bi-arrow-repeat', tone: 'warning' }
    ],
    '30d': [
      { label: 'الإيرادات', value: '$24.8k', change: '+12.4%', caption: 'مقارنة بالشهر السابق', icon: 'bi bi-currency-dollar', tone: '' },
      { label: 'الطلبات', value: '184', change: '+8.2%', caption: 'مقارنة بالأسبوع السابق', icon: 'bi bi-bag-check', tone: 'indigo' },
      { label: 'العملاء العائدون', value: '62%', change: '+3.7%', caption: 'معدل عودة العملاء', icon: 'bi bi-arrow-repeat', tone: 'warning' }
    ],
    '6m': [
      { label: 'الإيرادات', value: '$142.5k', change: '+21.8%', caption: 'النصف الأول من العام', icon: 'bi bi-currency-dollar', tone: '' },
      { label: 'الطلبات', value: '1,096', change: '+16.4%', caption: 'إجمالي الطلبات التوضيحي', icon: 'bi bi-bag-check', tone: 'indigo' },
      { label: 'العملاء العائدون', value: '67%', change: '+6.0%', caption: 'معدل الاحتفاظ بالعملاء', icon: 'bi bi-arrow-repeat', tone: 'warning' }
    ]
  };

  private readonly periodCharts: Record<ReportPeriod, Array<{ label: string; value: number }>> = {
    '7d': [
      { label: 'السبت', value: 52 },
      { label: 'الأحد', value: 64 },
      { label: 'الإثنين', value: 48 },
      { label: 'الثلاثاء', value: 78 },
      { label: 'الأربعاء', value: 72 },
      { label: 'الخميس', value: 92 }
    ],
    '30d': [
      { label: 'يناير', value: 45 },
      { label: 'فبراير', value: 70 },
      { label: 'مارس', value: 60 },
      { label: 'أبريل', value: 82 },
      { label: 'مايو', value: 90 },
      { label: 'يونيو', value: 76 }
    ],
    '6m': [
      { label: 'يوليو', value: 58 },
      { label: 'أغسطس', value: 66 },
      { label: 'سبتمبر', value: 74 },
      { label: 'أكتوبر', value: 84 },
      { label: 'نوفمبر', value: 95 },
      { label: 'ديسمبر', value: 88 }
    ]
  };

  highlights = [
    { title: 'نمو الطلبات', detail: 'زيادة توضيحية بنسبة 18% خلال الفترة.' },
    { title: 'الفئة الأكثر مبيعًا', detail: 'الإكسسوارات تتصدر هذا المثال.' },
    { title: 'مزامنة المخزون', detail: 'حالة توضيحية لعرض المؤشر.' }
  ];

  get activeStats() {
    return this.periodStats[this.period];
  }

  get activeMonths() {
    return this.periodCharts[this.period];
  }

  setPeriod(period: ReportPeriod): void {
    this.period = period;
  }
}

import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { NotificationService } from '../../services/notification.service';
import { DialogService } from '../../services/dialog.service';

interface WorkspacePreferences {
  name: string;
  currency: string;
  language: string;
}

type SettingsTab = 'all' | 'account' | 'workspace';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <main class="cz-page settings-page" dir="rtl">
      <header class="cz-page-header">
        <div>
          <span class="cz-kicker"><i class="bi bi-sliders"></i> تخصيص المتجر</span>
          <h1 class="cz-page-title">الإعدادات</h1>
          <p class="cz-page-subtitle">إدارة معلومات حسابك وتفضيلات مساحة العمل والأمان.</p>
        </div>
        <div class="d-flex align-items-center flex-wrap gap-2">
          <button class="cz-btn cz-btn-primary" type="submit" form="workspace-form">
            <i class="bi bi-check2"></i> حفظ التغييرات
          </button>
          <button class="cz-btn cz-btn-danger-outline" type="button" (click)="logout()">
            <i class="bi bi-box-arrow-right"></i> تسجيل الخروج
          </button>
        </div>
      </header>

      <div class="settings-tabs" role="tablist" aria-label="أقسام الإعدادات">
        <button type="button" class="cz-filter-tab" [class.active]="activeTab === 'all'" (click)="activeTab = 'all'">
          الكل
        </button>
        <button type="button" class="cz-filter-tab" [class.active]="activeTab === 'account'" (click)="activeTab = 'account'">
          <i class="bi bi-person-vcard"></i> الحساب
        </button>
        <button type="button" class="cz-filter-tab" [class.active]="activeTab === 'workspace'" (click)="activeTab = 'workspace'">
          <i class="bi bi-shop-window"></i> مساحة العمل
        </button>
      </div>

      <section class="settings-layout">
        <article class="cz-panel settings-card" *ngIf="activeTab === 'all' || activeTab === 'account'">
          <header class="cz-panel-header">
            <div>
              <h2 class="cz-panel-title">معلومات الحساب</h2>
              <p class="cz-panel-subtitle">بيانات الملف الشخصي والصلاحيات</p>
            </div>
            <span class="settings-card-icon"><i class="bi bi-person-vcard"></i></span>
          </header>

          <div class="settings-card-body">
            <div class="account-identity">
              <span class="account-avatar">{{ getInitials(profile.name) }}</span>
              <div class="account-meta">
                <strong>{{ profile.name }}</strong>
                <span class="cz-badge success">
                  <span class="cz-badge-dot"></span> {{ profile.role }}
                </span>
              </div>
            </div>

            <div class="account-fields">
              <div class="account-field">
                <span>البريد الإلكتروني</span>
                <strong>{{ profile.email }}</strong>
              </div>
              <div class="account-field">
                <span>نوع الحساب</span>
                <strong>{{ profile.role }}</strong>
              </div>
            </div>

            <div class="settings-note">
              <i class="bi bi-info-circle"></i>
              <span>تعرض هذه البيانات معلومات الحساب الحالي. لتغيير بيانات الحساب تواصل مع مسؤول النظام.</span>
            </div>
          </div>
        </article>

        <article class="cz-panel settings-card" *ngIf="activeTab === 'all' || activeTab === 'workspace'">
          <header class="cz-panel-header">
            <div>
              <h2 class="cz-panel-title">تفضيلات المتجر</h2>
              <p class="cz-panel-subtitle">تخصيص اسم مساحة العمل والعملة واللغة</p>
            </div>
            <span class="settings-card-icon workspace-icon"><i class="bi bi-shop-window"></i></span>
          </header>

          <div class="settings-card-body">
            <form id="workspace-form" (ngSubmit)="saveSettings()">
              <label class="settings-field">
                <span>اسم مساحة العمل</span>
                <div class="settings-input-wrap">
                  <i class="bi bi-building"></i>
                  <input type="text" name="workspaceName" [(ngModel)]="workspace.name" maxlength="80" required>
                </div>
              </label>

              <div class="settings-field-grid">
                <label class="settings-field">
                  <span>العملة المفضلة</span>
                  <select name="currency" [(ngModel)]="workspace.currency">
                    <option value="EGP">الجنيه المصري (EGP)</option>
                    <option value="USD">الدولار الأمريكي (USD)</option>
                    <option value="SAR">الريال السعودي (SAR)</option>
                    <option value="EUR">اليورو (EUR)</option>
                  </select>
                </label>

                <label class="settings-field">
                  <span>اللغة المفضلة</span>
                  <select name="language" [(ngModel)]="workspace.language">
                    <option value="ar">العربية</option>
                    <option value="en">English</option>
                    <option value="fr">Français</option>
                  </select>
                </label>
              </div>

              <div class="settings-note">
                <i class="bi bi-device-hdd"></i>
                <span>تُحفظ هذه التفضيلات محليًا على هذا الجهاز.</span>
              </div>

              <div class="workspace-actions">
                <button class="cz-btn cz-btn-primary" type="submit">
                  <i class="bi bi-check2"></i> حفظ التفضيلات
                </button>
                <button class="cz-btn cz-btn-secondary" type="button" (click)="resetDefaults()">
                  استعادة الافتراضي
                </button>
              </div>
            </form>
          </div>
        </article>
      </section>
    </main>
  `,
  styles: [
    ':host { display: block; color: var(--ink-800, #1d3429); }',
    '.settings-tabs { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 20px; }',
    '.settings-layout { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; gap: 18px; }',
    '.settings-card-body { padding: 20px 22px; }',
    '.settings-card-icon { width: 40px; height: 40px; display: grid; place-items: center; border-radius: 12px; background: var(--success-bg); color: var(--brand-600); font-size: 1.1rem; }',
    '.workspace-icon { background: var(--indigo-bg, #f1f2ff); color: var(--indigo-600, #545eaf); }',
    '.account-identity { display: flex; align-items: center; gap: 14px; padding: 16px; border: 1px solid var(--border-subtle); border-radius: 14px; background: var(--bg-subtle); }',
    `.account-avatar {
      width: 52px; height: 52px; display: grid; flex: 0 0 auto; place-items: center;
      border: 1px solid var(--success-border); border-radius: 15px;
      background: linear-gradient(145deg, #eff9f2, #dff1e5); color: var(--brand-700); font-size: 1.05rem; font-weight: 800;
    }`,
    '.account-meta { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; }',
    '.account-meta strong { color: var(--ink-900); font-size: 0.94rem; font-weight: 800; }',
    '.account-fields { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 14px; }',
    '.account-field { min-width: 0; display: flex; flex-direction: column; gap: 5px; padding: 13px; border: 1px solid var(--border-subtle); border-radius: 12px; }',
    '.account-field span { color: var(--ink-400); font-size: 0.72rem; font-weight: 600; }',
    '.account-field strong { overflow: hidden; color: var(--ink-800); font-size: 0.78rem; text-overflow: ellipsis; white-space: nowrap; direction: ltr; text-align: right; }',
    '.settings-note { display: flex; align-items: flex-start; gap: 8px; margin-top: 16px; padding: 11px 13px; border-radius: 10px; background: var(--bg-subtle); color: var(--ink-500); font-size: 0.74rem; line-height: 1.55; }',
    '.settings-note i { flex: 0 0 auto; margin-top: 2px; color: var(--brand-600); }',
    '.settings-field { display: flex; flex-direction: column; gap: 7px; margin-bottom: 16px; color: var(--ink-700); font-size: 0.78rem; font-weight: 700; }',
    '.settings-field-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }',
    '.settings-input-wrap { position: relative; }',
    '.settings-input-wrap > i { position: absolute; top: 50%; right: 12px; color: var(--ink-400); transform: translateY(-50%); }',
    `.settings-field input, .settings-field select {
      width: 100%; min-height: 43px; padding: 0 12px; border: 1px solid var(--border-default); border-radius: 10px;
      outline: 0; background: var(--bg-subtle); color: var(--ink-900); font: inherit; font-size: 0.82rem; font-weight: 500;
      transition: border-color 0.16s ease, box-shadow 0.16s ease, background 0.16s ease;
    }`,
    '.settings-field input { padding-right: 36px; }',
    '.settings-field input:focus, .settings-field select:focus { background: #fff; border-color: var(--brand-500); box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.14); }',
    '.workspace-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 16px; }',
    '@media (max-width: 880px) { .settings-layout { grid-template-columns: 1fr; } }',
    '@media (max-width: 580px) { .settings-field-grid, .account-fields { grid-template-columns: 1fr; } }'
  ]
})
export class SettingsComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly notifications = inject(NotificationService);
  private readonly dialogService = inject(DialogService);
  private readonly storageKey = 'coze-store-workspace-preferences';

  activeTab: SettingsTab = 'all';
  profile = { name: 'مستخدم', email: 'غير متوفر', role: 'مستخدم' };
  workspace: WorkspacePreferences = {
    name: 'Coze Store',
    currency: 'EGP',
    language: 'ar'
  };

  ngOnInit(): void {
    const user = this.authService.currentUser;
    this.profile = {
      name: [user.firstName, user.lastName].filter(Boolean).join(' ') || 'مستخدم',
      email: user.email || 'غير متوفر',
      role: user.role || 'مستخدم'
    };

    try {
      const saved = localStorage.getItem(this.storageKey);
      if (saved) {
        this.workspace = { ...this.workspace, ...JSON.parse(saved) as Partial<WorkspacePreferences> };
      }
    } catch (error) {
      console.error('Unable to load workspace preferences:', error);
      this.notifications.warning('تعذر تحميل التفضيلات', 'سيتم استخدام الإعدادات الافتراضية.');
    }
  }

  getInitials(name: string): string {
    return name.split(/\s+/).slice(0, 2).map(part => part[0] || '').join('') || 'م';
  }

  saveSettings(): void {
    const name = this.workspace.name.trim();
    if (!name) {
      this.notifications.warning('اسم مساحة العمل مطلوب', 'أدخل اسمًا قبل حفظ التفضيلات.');
      return;
    }

    this.workspace.name = name;
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.workspace));
      this.notifications.success('تم الحفظ', 'تم حفظ تفضيلات مساحة العمل على هذا الجهاز.');
    } catch (error) {
      console.error('Unable to save workspace preferences:', error);
      this.notifications.error('تعذر الحفظ', 'لم نتمكن من حفظ التفضيلات على هذا الجهاز.');
    }
  }

  resetDefaults(): void {
    this.workspace = { name: 'Coze Store', currency: 'EGP', language: 'ar' };
    this.saveSettings();
  }

  async logout(): Promise<void> {
    const confirmed = await this.dialogService.confirm(
      'تسجيل الخروج؟',
      'هل تريد إنهاء جلستك الحالية والخروج من لوحة التحكم؟',
      'تسجيل الخروج',
      'إلغاء',
      'danger'
    );
    if (!confirmed) return;

    this.authService.logout();
    await this.router.navigate(['/login']);
  }
}

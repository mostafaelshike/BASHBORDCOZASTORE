import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container-fluid py-3" style="background-color: #F0FDF4; min-height: 100vh;">
      <div class="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <h2 class="mb-1 fw-bold" style="color: #047857;">Profile & Workspace Info</h2>
          <p class="text-muted mb-0">Update your personal details, workspace name, and regional settings.</p>
        </div>
        
        <!-- مجموعة الأزرار في الأعلى -->
        <div class="d-flex gap-2">
          <button class="btn px-4 py-2 text-white fw-bold rounded-pill shadow-sm" style="background-color: #10B981; border: none;">Save Changes</button>
          
          <!-- زر تسجيل الخروج -->
          <button class="btn px-3 py-2 fw-bold rounded-pill shadow-sm text-danger border-danger bg-white" 
                  (click)="showLogoutModal = true">
            <i class="bi bi-box-arrow-right me-1"></i> Logout
          </button>
        </div>
      </div>

      <div class="row g-4">
        <!-- قسم البيانات الشخصية -->
        <div class="col-12 col-lg-6">
          <div class="glass-card p-4 bg-white shadow-sm border-0 rounded-4 h-100">
            <div class="d-flex justify-content-between align-items-center mb-4">
              <h5 class="fw-bold mb-0" style="color: #047857;">Personal Information</h5>
              <i class="bi bi-person-badge fs-4" style="color: #10B981;"></i>
            </div>
            
            <div class="mb-3">
              <label class="form-label text-secondary small fw-bold">Full Name</label>
              <input type="text" class="form-control custom-input" [value]="profile.name" />
            </div>

            <div class="mb-3">
              <label class="form-label text-secondary small fw-bold">Email Address</label>
              <input type="email" class="form-control custom-input" [value]="profile.email" />
            </div>

            <div class="mb-2">
              <label class="form-label text-secondary small fw-bold">Phone Number</label>
              <input type="text" class="form-control custom-input" [value]="profile.phone" />
            </div>
          </div>
        </div>

        <!-- قسم إعدادات مساحة العمل -->
        <div class="col-12 col-lg-6">
          <div class="glass-card p-4 bg-white shadow-sm border-0 rounded-4 h-100">
            <div class="d-flex justify-content-between align-items-center mb-4">
              <h5 class="fw-bold mb-0" style="color: #047857;">Workspace Details</h5>
              <i class="bi bi-building fs-4" style="color: #10B981;"></i>
            </div>

            <div class="mb-3">
              <label class="form-label text-secondary small fw-bold">Workspace Name</label>
              <input type="text" class="form-control custom-input" [value]="workspace.name" />
            </div>

            <div class="mb-3">
              <label class="form-label text-secondary small fw-bold">Default Currency</label>
              <select class="form-select custom-input">
                <option *ngFor="let curr of workspace.currencies" [selected]="curr === workspace.selectedCurrency">{{ curr }}</option>
              </select>
            </div>

            <div class="mb-2">
              <label class="form-label text-secondary small fw-bold">Language</label>
              <select class="form-select custom-input">
                <option *ngFor="let lang of workspace.languages" [selected]="lang === workspace.selectedLanguage">{{ lang }}</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <!-- نافذة تأكيد الخروج (Dialog / Modal) -->
      <div class="modal fade show d-block" tabindex="-1" style="background-color: rgba(0,0,0,0.5);" *ngIf="showLogoutModal">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content border-0 rounded-4 p-3 shadow-lg">
            <div class="modal-header border-0 pb-0">
              <h5 class="modal-title fw-bold" style="color: #047857;">Confirm Logout</h5>
              <button type="button" class="btn-close" (click)="showLogoutModal = false"></button>
            </div>
            <div class="modal-body text-secondary">
              Are you sure you want to log out of your account? You will need to sign in again to access your dashboard.
            </div>
            <div class="modal-footer border-0 pt-0">
              <button type="button" class="btn btn-light rounded-pill px-4 fw-bold text-muted" (click)="showLogoutModal = false">Cancel</button>
              <button type="button" class="btn rounded-pill px-4 fw-bold text-white" style="background-color: #10B981;" (click)="confirmLogout()">Yes, Logout</button>
            </div>
          </div>
        </div>
      </div>

    </div>
  `,
  styles: [
    '.glass-card { border-radius: 20px; transition: transform 0.2s ease; }',
    '.custom-input { padding: 0.75rem 1rem; border-radius: 12px; border: 1px solid #e2e8f0; background-color: #f8fafc; font-size: 0.95rem; }',
    '.custom-input:focus { background-color: #ffffff; border-color: #10B981; box-shadow: 0 0 0 0.25rem rgba(16, 185, 129, 0.15); }'
  ]
})
export class SettingsComponent {
  // حقن خدمة الـ Router
  private router = inject(Router);

  showLogoutModal = false;

  profile = {
    name: 'Ahmed Mohamed',
    email: 'ahmed.mohamed@example.com',
    phone: '+20 101 234 5678'
  };

  workspace = {
    name: 'Emerald Enterprise Hub',
    currencies: ['USD ($)', 'EUR (€)', 'EGP (EGP)', 'SAR (SAR)'],
    selectedCurrency: 'USD ($)',
    languages: ['English', 'Arabic', 'French'],
    selectedLanguage: 'English'
  };

  confirmLogout() {
    this.showLogoutModal = false;
    // التوجيه لصفحة تسجيل الدخول بنجاح
    this.router.navigate(['/login']);
  }
}
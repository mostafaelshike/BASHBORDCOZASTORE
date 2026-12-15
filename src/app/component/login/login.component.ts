import { Component } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './login.component.html'
})
export class LoginComponent {

  email = '';
  password = '';
  errorMessage = '';
  loading = false;
  showPassword = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  login() {
    this.errorMessage = '';
    const email = this.email.trim();

    if (!email || !this.password) {
      this.errorMessage = 'أدخل البريد الإلكتروني وكلمة المرور.';
      return;
    }

    if (this.password.length > 72) {
      this.errorMessage = 'كلمة المرور يجب ألا تتجاوز 72 حرفًا.';
      return;
    }

    this.loading = true;

    this.authService.login(email, this.password).subscribe({
      next: () => {
        if (this.authService.currentUser.role !== 'admin') {
          this.authService.logout();
          this.errorMessage = 'هذا الحساب ليس لديه صلاحية دخول لوحة التحكم. يلزم استخدام حساب مدير.';
          this.loading = false;
          return;
        }
        this.router.navigate(['/']);
      },
      error: (error: HttpErrorResponse) => {
        const responseMessage = typeof error.error === 'string'
          ? error.error.trim()
          : error.error?.message;
        const validationDetails = Array.isArray(error.error?.errors)
          ? error.error.errors
            .map((item: { field?: string; message?: string }) =>
              [item.field, item.message].filter(Boolean).join(': ')
            )
            .filter(Boolean)
            .join('; ')
          : '';
        this.errorMessage = validationDetails
          ? `${responseMessage || 'Invalid login request.'} ${validationDetails}`
          : responseMessage || (
          error.status === 0 || error.status >= 500
            ? 'تعذر الاتصال بالخادم. تحقق من تشغيل الباك إند وحاول مرة أخرى.'
            : 'الإيميل أو الباسورد غير صحيح'
        );
        this.loading = false;
      }
    });
  }
}


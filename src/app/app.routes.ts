import { Routes } from '@angular/router';
import { adminGuard } from './guard/gauth.guard';
import { AdminLayoutComponent } from './component/layouts/admin-layout/admin-layout.component';

export const routes: Routes = [

  // 1️⃣ صفحة Login لوحدها
  {
    path: 'login',
    loadComponent: () => import('./component/login/login.component').then(m => m.LoginComponent)
  },

  // 2️⃣ الموقع كله (بعد Login)
  {
    path: '',
    canActivate: [adminGuard],
    component: AdminLayoutComponent,
    children: [
      {
        path: '',
        loadComponent: () => import('./component/dashbord/home.component').then(m => m.HomeComponent)
      },
      {
        path: 'product',
        loadComponent: () => import('./component/product/product.component').then(m => m.ProductComponent)
      },
      {
        path: 'order',
        loadComponent: () => import('./component/order/order.component').then(m => m.OrderComponent)
      },
      {
        path: 'users',
        loadComponent: () => import('./component/users/users.component').then(m => m.UsersComponent)
      },
      {
        path: 'creat-product',
        loadComponent: () => import('./component/creat-product/creat-product.component').then(m => m.CreatProductComponent)
      },
      {
        path: 'update-product/:id',
        loadComponent: () => import('./component/update-product/update-product.component').then(m => m.UpdateProductComponent)
      },
      {
        path: 'reports',
        loadComponent: () => import('./component/reports/reports.component').then(m => m.ReportsComponent)
      },
      {
        path: 'settings',
        loadComponent: () => import('./component/settings/settings.component').then(m => m.SettingsComponent)
      }
    ]
  },

  { path: '**', redirectTo: 'login' }
];

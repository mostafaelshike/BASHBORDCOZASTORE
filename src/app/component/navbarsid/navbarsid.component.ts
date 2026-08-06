import { Component, HostListener } from '@angular/core';
import { SidebarService } from '../../services/service-navbar.service';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-navbarsid',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './navbarsid.component.html',
  styleUrl: './navbarsid.component.css'
})
export class NavbarsidComponent {
  isOpen = true;

  navItems = [
    { path: '', label: 'Dashboard', icon: 'bi bi-grid-1x2' },
    { path: '/product', label: 'Products', icon: 'bi bi-box-seam' },
    { path: '/order', label: 'Orders', icon: 'bi bi-cart-check' },
    { path: '/users', label: 'Users', icon: 'bi bi-people' },
    { path: '/reports', label: 'Reports', icon: 'bi bi-bar-chart-line' },
    { path: '/settings', label: 'Settings', icon: 'bi bi-gear' }
  ];

  constructor(private sidebarService: SidebarService) {
    this.sidebarService.isOpen$.subscribe(v => this.isOpen = v);
  }

  // بيتواصل مع الـ Service عشان كل الحالة تتحدث في مكان واحد
  toggleSidebar() {
    this.sidebarService.toggle();
  }

  // على الموبايل، لما تدوس على أي عنصر في القائمة، تتقفل تلقائي
  onNavClick() {
    if (window.innerWidth <= 768) {
      this.sidebarService.close();
    }
  }
}
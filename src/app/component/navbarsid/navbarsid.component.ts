import { Component, DestroyRef, HostListener } from '@angular/core';
import { SidebarService } from '../../services/service-navbar.service';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DialogService } from '../../services/dialog.service';
import { AuthService } from '../../services/auth.service';
import { filter } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

interface NavChild {
  path: string;
  label: string;
  icon: string;
}

interface NavItem {
  id: string;
  path?: string;
  label: string;
  icon: string;
  exact?: boolean;
  children?: NavChild[];
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

@Component({
  selector: 'app-navbarsid',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './navbarsid.component.html',
  styleUrl: './navbarsid.component.css'
})
export class NavbarsidComponent {
  isOpen = true;
  expandedGroups: Record<string, boolean> = { products: true };
  currentUrl = '';

  readonly navGroups: NavGroup[] = [
    {
      title: 'Overview',
      items: [
        { id: 'dashboard', path: '/', label: 'Dashboard', icon: 'bi bi-grid-1x2-fill', exact: true }
      ]
    },
    {
      title: 'Commerce',
      items: [
        {
          id: 'products',
          label: 'Products',
          icon: 'bi bi-box-seam-fill',
          children: [
            { path: '/product', label: 'All Products', icon: 'bi bi-collection' },
            { path: '/creat-product', label: 'Add Product', icon: 'bi bi-plus-square' }
          ]
        },
        { id: 'orders', path: '/order', label: 'Orders', icon: 'bi bi-receipt-cutoff', exact: true }
      ]
    },
    {
      title: 'Management',
      items: [
        { id: 'users', path: '/users', label: 'Users', icon: 'bi bi-people-fill', exact: true },
        { id: 'reports', path: '/reports', label: 'Reports', icon: 'bi bi-bar-chart-line-fill', exact: true }
      ]
    },
    {
      title: 'System',
      items: [
        { id: 'settings', path: '/settings', label: 'Settings', icon: 'bi bi-sliders', exact: true }
      ]
    }
  ];

  constructor(
    private sidebarService: SidebarService,
    private dialogService: DialogService,
    private authService: AuthService,
    private router: Router,
    destroyRef: DestroyRef
  ) {
    this.sidebarService.isOpen$.pipe(takeUntilDestroyed(destroyRef)).subscribe(v => {
      this.isOpen = v;
    });

    this.syncRouteState(this.router.url);
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      takeUntilDestroyed(destroyRef)
    ).subscribe(e => this.syncRouteState(e.urlAfterRedirects));
  }

  private syncRouteState(url: string): void {
    this.currentUrl = url.split('?')[0];
    if (this.isProductsSectionActive()) {
      this.expandedGroups['products'] = true;
    }
  }

  isProductsSectionActive(): boolean {
    return (
      this.currentUrl.startsWith('/product') ||
      this.currentUrl.startsWith('/creat-product') ||
      this.currentUrl.startsWith('/update-product')
    );
  }

  isGroupExpanded(id: string): boolean {
    return Boolean(this.expandedGroups[id]);
  }

  toggleGroup(item: NavItem): void {
    if (!this.isOpen && window.innerWidth > 992) {
      this.sidebarService.open();
      this.expandedGroups[item.id] = true;
      return;
    }
    this.expandedGroups[item.id] = !this.expandedGroups[item.id];
  }

  closeMobileSidebar(): void {
    this.sidebarService.close();
  }

  toggleSidebar(event: Event): void {
    event.stopPropagation();

    if (window.innerWidth <= 992) {
      this.sidebarService.close();
      return;
    }

    if (this.isOpen) {
      this.sidebarService.close();
    } else {
      this.sidebarService.open();
    }
  }

  onNavClick(): void {
    if (window.innerWidth <= 992) {
      this.sidebarService.close();
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (window.innerWidth <= 992 && this.isOpen) {
      this.sidebarService.close();
    }
  }

  async logout(): Promise<void> {
    const confirmed = await this.dialogService.confirm(
      'Confirm sign out',
      'Are you sure you want to sign out of your account?',
      'Sign out',
      'Stay',
      'danger'
    );

    if (!confirmed) return;

    this.authService.logout();
    this.sidebarService.close();
    await this.router.navigate(['/login']);
  }
}

import { Component, DestroyRef, ElementRef, HostListener } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { NavbarsidComponent } from '../../navbarsid/navbarsid.component';
import { NotificationCenterComponent } from '../../shared/notification-center/notification-center.component';
import { DialogHostComponent } from '../../shared/dialog-host/dialog-host.component';
import { SidebarService } from '../../../services/service-navbar.service';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';
import { filter } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '../../../services/auth.service';
import { DialogService } from '../../../services/dialog.service';

interface BreadcrumbItem {
  label: string;
  path?: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, NavbarsidComponent, NotificationCenterComponent, DialogHostComponent, CommonModule],
  templateUrl: './admin-layout.component.html',
  styleUrl: './admin-layout.component.css'
})
export class AdminLayoutComponent {
  isOpen$: Observable<boolean>;
  pageTitle = 'Dashboard';
  breadcrumbs: BreadcrumbItem[] = [];
  profileMenuOpen = false;
  readonly currentYear = new Date().getFullYear();
  readonly currentUser: AuthService['currentUser'];

  constructor(
    private sidebarService: SidebarService,
    private router: Router,
    private authService: AuthService,
    private dialogService: DialogService,
    private elementRef: ElementRef<HTMLElement>,
    destroyRef: DestroyRef
  ) {
    this.isOpen$ = this.sidebarService.isOpen$;
    this.currentUser = authService.currentUser;
    this.updateRouteMeta();

    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      takeUntilDestroyed(destroyRef)
    ).subscribe(() => {
      this.profileMenuOpen = false;
      this.updateRouteMeta();
    });
  }

  get userDisplayName(): string {
    const full = [this.currentUser.firstName, this.currentUser.lastName].filter(Boolean).join(' ').trim();
    return full || 'Administrator';
  }

  get userInitials(): string {
    const first = this.currentUser.firstName?.charAt(0) || '';
    const last = this.currentUser.lastName?.charAt(0) || '';
    return (first + last).toUpperCase() || this.currentUser.email?.charAt(0)?.toUpperCase() || 'A';
  }

  closeSidebar(): void {
    this.sidebarService.close();
  }

  toggleSidebar(): void {
    this.sidebarService.toggle();
  }

  @HostListener('window:resize')
  onWindowResize(): void {
    if (window.innerWidth <= 992) {
      this.sidebarService.close();
    } else {
      this.sidebarService.open();
    }
  }

  toggleProfileMenu(event: Event): void {
    event.stopPropagation();
    this.profileMenuOpen = !this.profileMenuOpen;
  }

  closeProfileMenu(): void {
    this.profileMenuOpen = false;
  }

  async signOut(): Promise<void> {
    this.profileMenuOpen = false;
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

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    if (!this.profileMenuOpen) return;
    const menuEl = this.elementRef.nativeElement.querySelector('.profile-menu-wrap');
    if (menuEl && !menuEl.contains(event.target as Node)) {
      this.profileMenuOpen = false;
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.profileMenuOpen = false;
  }

  private updateRouteMeta(): void {
    const path = this.router.url.split('?')[0].split('/').filter(Boolean)[0] || '';
    const routeMap: Record<string, { title: string; crumbs: BreadcrumbItem[] }> = {
      '': {
        title: 'Dashboard',
        crumbs: [{ label: 'COZE STORE', path: '/' }, { label: 'Dashboard' }]
      },
      product: {
        title: 'Products',
        crumbs: [{ label: 'COZE STORE', path: '/' }, { label: 'Products' }]
      },
      'creat-product': {
        title: 'Create Product',
        crumbs: [{ label: 'COZE STORE', path: '/' }, { label: 'Products', path: '/product' }, { label: 'Create' }]
      },
      'update-product': {
        title: 'Edit Product',
        crumbs: [{ label: 'COZE STORE', path: '/' }, { label: 'Products', path: '/product' }, { label: 'Edit' }]
      },
      order: {
        title: 'Orders',
        crumbs: [{ label: 'COZE STORE', path: '/' }, { label: 'Orders' }]
      },
      users: {
        title: 'Users',
        crumbs: [{ label: 'COZE STORE', path: '/' }, { label: 'Users' }]
      },
      reports: {
        title: 'Reports',
        crumbs: [{ label: 'COZE STORE', path: '/' }, { label: 'Reports' }]
      },
      settings: {
        title: 'Settings',
        crumbs: [{ label: 'COZE STORE', path: '/' }, { label: 'Settings' }]
      }
    };

    const meta = routeMap[path] || routeMap[''];
    this.pageTitle = meta.title;
    this.breadcrumbs = meta.crumbs;
  }
}

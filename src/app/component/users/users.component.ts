import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { CommonModule } from '@angular/common';
import { LoadingShimmerComponent } from '../shared/loading-shimmer/loading-shimmer.component';
import { PaginationComponent } from '../shared/pagination/pagination.component';
import { Subscription } from 'rxjs';

interface UserRecord {
  firstName?: string;
  lastName?: string;
  email?: string;
  role?: string;
}

type RoleFilter = 'all' | 'admin' | 'customer';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, LoadingShimmerComponent, PaginationComponent],
  templateUrl: './users.component.html'
})
export class UsersComponent implements OnInit {
  users: UserRecord[] = [];
  loading = true;
  loadError = false;
  searchTerm = '';
  roleFilter: RoleFilter = 'all';
  viewMode: 'cards' | 'table' = 'cards';
  pageSize = 12;
  pageIndex = 0;
  hasNextPage = false;
  private pageCursors: Array<string | null> = [null];
  private usersRequest?: Subscription;

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    this.getUsers();
  }

  get filteredUsers(): UserRecord[] {
    const term = this.searchTerm.trim().toLowerCase();
    return this.users.filter(user => {
      const roleMatch =
        this.roleFilter === 'all' ||
        (this.roleFilter === 'admin' && this.isAdmin(user)) ||
        (this.roleFilter === 'customer' && !this.isAdmin(user));
      if (!roleMatch) return false;

      return !term
        || this.getDisplayName(user).toLowerCase().includes(term)
        || user.email?.toLowerCase().includes(term);
    });
  }

  get adminCount(): number {
    return this.users.filter(user => this.isAdmin(user)).length;
  }

  get customerCount(): number {
    return this.users.length - this.adminCount;
  }

  getUsers(): void {
    this.loading = true;
    this.loadError = false;
    this.usersRequest?.unsubscribe();
    this.usersRequest = this.authService.getUsersPage(
      this.pageSize,
      this.pageCursors[this.pageIndex],
      this.searchTerm.trim()
    ).subscribe({
      next: page => {
        this.users = page.users || [];
        this.hasNextPage = page.pagination.hasMore;
        if (this.pageCursors.length > this.pageIndex + 1) {
          this.pageCursors = this.pageCursors.slice(0, this.pageIndex + 1);
        }
        if (page.pagination.nextCursor) {
          this.pageCursors[this.pageIndex + 1] = page.pagination.nextCursor;
        }
        this.loading = false;
      },
      error: err => {
        console.error('Error fetching users:', err);
        this.loadError = true;
        this.loading = false;
      }
    });
  }

  onSearchChange(value: string): void {
    this.searchTerm = value;
    this.pageIndex = 0;
    this.pageCursors = [null];
    this.getUsers();
  }

  onRoleFilterChange(filter: RoleFilter): void {
    this.roleFilter = filter;
  }

  clearFilters(): void {
    this.roleFilter = 'all';
    if (this.searchTerm) {
      this.onSearchChange('');
    }
  }

  onPageSizeChange(size: number): void {
    this.pageSize = size;
    this.pageIndex = 0;
    this.pageCursors = [null];
    this.getUsers();
  }

  goToPreviousPage(): void {
    if (this.pageIndex === 0) return;
    this.pageIndex -= 1;
    this.getUsers();
  }

  goToNextPage(): void {
    if (!this.hasNextPage) return;
    this.pageIndex += 1;
    this.getUsers();
  }

  getDisplayName(user: UserRecord): string {
    const name = `${user.firstName || ''} ${user.lastName || ''}`.trim();
    return name || 'مستخدم بدون اسم';
  }

  getInitials(user: UserRecord): string {
    const initials = `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.trim();
    return initials || user.email?.[0]?.toUpperCase() || '؟';
  }

  isAdmin(user: UserRecord): boolean {
    return user.role?.toLowerCase() === 'admin';
  }

  getRoleLabel(user: UserRecord): string {
    return this.isAdmin(user) ? 'مدير' : 'مستخدم';
  }
}

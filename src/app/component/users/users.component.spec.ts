import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { UsersComponent } from './users.component';
import { AuthService } from '../../services/auth.service';

describe('UsersComponent', () => {
  let component: UsersComponent;
  let fixture: ComponentFixture<UsersComponent>;
  let authService: jasmine.SpyObj<AuthService>;

  beforeEach(async () => {
    authService = jasmine.createSpyObj<AuthService>('AuthService', ['getUsersPage']);
    authService.getUsersPage.and.returnValue(of({
      users: [],
      pagination: { limit: 12, hasMore: true, nextCursor: 'next-users-cursor' }
    }));

    await TestBed.configureTestingModule({
      imports: [UsersComponent],
      providers: [{ provide: AuthService, useValue: authService }]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UsersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('uses cursor pagination and returns to the first page', () => {
    authService.getUsersPage.calls.reset();
    authService.getUsersPage.and.returnValue(of({
      users: [],
      pagination: { limit: 12, hasMore: false, nextCursor: null }
    }));

    component.goToNextPage();

    expect(authService.getUsersPage).toHaveBeenCalledWith(12, 'next-users-cursor', '');
    expect(component.pageIndex).toBe(1);

    component.goToPreviousPage();

    expect(authService.getUsersPage).toHaveBeenCalledWith(12, null, '');
    expect(component.pageIndex).toBe(0);
  });
});

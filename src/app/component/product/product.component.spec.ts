import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ProductComponent } from './product.component';
import { ProductService } from '../../services/product.service';
import { DialogService } from '../../services/dialog.service';
import { NotificationService } from '../../services/notification.service';

describe('ProductComponent', () => {
  let component: ProductComponent;
  let fixture: ComponentFixture<ProductComponent>;
  let productService: jasmine.SpyObj<ProductService>;

  beforeEach(async () => {
    productService = jasmine.createSpyObj<ProductService>('ProductService', ['getProductPage']);
    productService.getProductPage.and.returnValue(of({
      data: [],
      pagination: { limit: 12, hasMore: true, nextCursor: 'next-page-cursor' }
    }));

    await TestBed.configureTestingModule({
      imports: [ProductComponent],
      providers: [
        { provide: ProductService, useValue: productService },
        { provide: DialogService, useValue: { confirm: jasmine.createSpy() } },
        { provide: NotificationService, useValue: { error: jasmine.createSpy() } }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProductComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('uses the next cursor and returns to the first page', () => {
    productService.getProductPage.calls.reset();
    productService.getProductPage.and.returnValue(of({
      data: [],
      pagination: { limit: 12, hasMore: false, nextCursor: null }
    }));

    component.goToNextPage();

    expect(productService.getProductPage).toHaveBeenCalledWith({
      limit: 12,
      cursor: 'next-page-cursor',
      category: undefined,
      search: undefined
    });
    expect(component.pageIndex).toBe(1);

    component.goToPreviousPage();

    expect(productService.getProductPage).toHaveBeenCalledWith({
      limit: 12,
      cursor: null,
      category: undefined,
      search: undefined
    });
    expect(component.pageIndex).toBe(0);
  });
});

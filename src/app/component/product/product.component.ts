import { Component, OnInit } from '@angular/core';
import { ProductService } from '../../services/product.service';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { LoadingShimmerComponent } from '../shared/loading-shimmer/loading-shimmer.component';
import { DialogService } from '../../services/dialog.service';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-product',
  standalone: true,
  imports: [CommonModule, RouterLink, LoadingShimmerComponent],
  templateUrl: './product.component.html',
  styleUrl: './product.component.css'
})
export class ProductComponent implements OnInit {
  products: any[] = [];
  filteredProducts: any[] = [];
  loading = true;

  constructor(
    private productService: ProductService,
    private router: Router,
    private dialogService: DialogService,
    private notifications: NotificationService
  ) {}

  ngOnInit() {
    this.loadProducts();
  }

  loadProducts() {
    this.loading = true;
    this.productService.getAllProducts().subscribe({
      next: (res) => {
        this.products = res || [];
        this.filteredProducts = [...this.products];
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        console.error(err);
        this.notifications.error('Catalog Error', 'Unable to load products from API.');
      }
    });
  }

  filterProducts(event: any) {
    const term = event.target.value.toLowerCase().trim();
    if (!term) {
      this.filteredProducts = [...this.products];
    } else {
      this.filteredProducts = this.products.filter(p => 
        p.name?.toLowerCase().includes(term) || 
        p.category?.toLowerCase().includes(term)
      );
    }
  }

  async deleteProduct(id: string) {
    const confirmed = await this.dialogService.confirm('Delete Product', 'Are you sure you want to delete this item?');
    if (!confirmed) return;

    this.productService.deleteProduct(id).subscribe({
      next: () => {
        this.notifications.success('Deleted', 'Product removed successfully.');
        this.loadProducts();
      },
      error: (err) => {
        console.error(err);
        this.notifications.error('Error', 'Failed to delete product.');
      }
    });
  }

  editProduct(id: string) {
    this.router.navigate(['/update-product', id]);
  }
}
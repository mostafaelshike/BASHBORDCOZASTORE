import { Component, HostListener, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { LoadingShimmerComponent } from '../shared/loading-shimmer/loading-shimmer.component';
import { PaginationComponent } from '../shared/pagination/pagination.component';
import { ProductService } from '../../services/product.service';
import { DialogService } from '../../services/dialog.service';
import { NotificationService } from '../../services/notification.service';
import { exceedsProductUploadLimit } from '../../services/product-image.utils';

interface ProductRecord {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  sectionType?: string;
  sizes: string[];
  images: string[];
}

interface ProductImagePreview {
  url: string;
  file?: File;
}

@Component({
  selector: 'app-product',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LoadingShimmerComponent, PaginationComponent],
  templateUrl: './product.component.html',
  styleUrl: './product.component.css'
})
export class ProductComponent implements OnInit {
  products: ProductRecord[] = [];
  loading = true;
  loadError = false;
  submitting = false;
  searchTerm = '';
  selectedCategory = '';
  viewMode: 'cards' | 'table' = 'cards';
  pageSize = 12;
  pageIndex = 0;
  hasNextPage = false;
  private pageCursors: Array<string | null> = [null];
  private productsRequest?: Subscription;
  productForm!: FormGroup;
  editingProduct: ProductRecord | null = null;
  modalOpen = false;
  imagePreviews: ProductImagePreview[] = [];

  readonly categories = ['Men', 'Women', 'Kids', 'Bag', 'Shoes', 'Watches'];
  readonly sectionTypes = ['Clothing', 'Accessories', 'Electronics'];
  readonly sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'];

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private dialogService: DialogService,
    private notifications: NotificationService
  ) {}

  ngOnInit(): void {
    this.buildForm();
    this.loadProducts();
  }

  get sizesArray(): FormArray {
    return this.productForm.get('sizes') as FormArray;
  }

  get filteredProducts(): ProductRecord[] {
    return this.products;
  }

  get categoryCount(): number {
    return new Set(this.products.map(product => product.category).filter(Boolean)).size;
  }

  loadProducts(): void {
    this.loading = true;
    this.loadError = false;
    this.productsRequest?.unsubscribe();
    this.productsRequest = this.productService.getProductPage({
      limit: this.pageSize,
      cursor: this.pageCursors[this.pageIndex],
      category: this.selectedCategory || undefined,
      search: this.searchTerm.trim() || undefined
    }).subscribe({
      next: page => {
        this.products = (page.data || []).map(product => ({
          ...product,
          images: product.images || [],
          sizes: product.sizes || []
        }));
        this.hasNextPage = page.pagination.hasMore;
        if (this.pageCursors.length > this.pageIndex + 1) {
          this.pageCursors = this.pageCursors.slice(0, this.pageIndex + 1);
        }
        if (page.pagination.nextCursor) {
          this.pageCursors[this.pageIndex + 1] = page.pagination.nextCursor;
        }
        this.loading = false;
      },
      error: error => {
        this.loading = false;
        this.loadError = true;
        console.error(error);
        this.notifications.error('Catalog error', 'Unable to load products from the catalog.');
      }
    });
  }

  onSearchChange(value: string): void {
    this.searchTerm = value;
    this.resetPagination();
  }

  onCategoryChange(value: string): void {
    this.selectedCategory = value;
    this.resetPagination();
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedCategory = '';
    this.resetPagination();
  }

  onPageSizeChange(size: number): void {
    this.pageSize = size;
    this.resetPagination();
  }

  goToPreviousPage(): void {
    if (this.pageIndex === 0) return;
    this.pageIndex -= 1;
    this.loadProducts();
  }

  goToNextPage(): void {
    if (!this.hasNextPage) return;
    this.pageIndex += 1;
    this.loadProducts();
  }

  private resetPagination(): void {
    this.pageIndex = 0;
    this.pageCursors = [null];
    this.loadProducts();
  }

  openCreateModal(): void {
    this.editingProduct = null;
    this.imagePreviews = [];
    this.productForm.reset({
      name: '',
      description: '',
      price: 0,
      category: '',
      sectionType: '',
      images: null
    });
    this.sizesArray.clear();
    this.productForm.get('images')?.setValidators(Validators.required);
    this.productForm.get('images')?.updateValueAndValidity();
    this.modalOpen = true;
  }

  openEditModal(product: ProductRecord): void {
    this.editingProduct = product;
    this.imagePreviews = (product.images || []).map(url => ({ url }));
    this.productForm.reset({
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
      sectionType: product.sectionType || '',
      images: this.imagePreviews.length ? this.imagePreviews : null
    });
    this.sizesArray.clear();
    (product.sizes || []).forEach(size => this.sizesArray.push(this.fb.control(size)));
    this.productForm.get('images')?.clearValidators();
    this.productForm.get('images')?.updateValueAndValidity();
    this.modalOpen = true;
  }

  closeModal(): void {
    if (this.submitting) return;
    this.releasePreviewUrls();
    this.modalOpen = false;
    this.editingProduct = null;
  }

  onSizeChange(size: string, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    const index = this.sizesArray.controls.findIndex(control => control.value === size);

    if (checked && index === -1) {
      this.sizesArray.push(this.fb.control(size));
    } else if (!checked && index !== -1) {
      this.sizesArray.removeAt(index);
    }
  }

  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files || []);
    const allowedImage = /\.(?:avif|bmp|gif|heic|heif|ico|jpe?g|png|tiff?|webp)$/i;
    const invalidFile = files.find(file =>
      ((!file.type.startsWith('image/') && !allowedImage.test(file.name)) ||
       file.size > 4 * 1024 * 1024)
    );
    if (invalidFile) {
      this.notifications.warning(
        'Invalid image',
        'Use a valid image smaller than 4 MiB.'
      );
      input.value = '';
      return;
    }

    const availableSlots = 5 - this.imagePreviews.length;
    const filesToAdd = files.slice(0, availableSlots);
    const uploadedFiles = [
      ...this.imagePreviews.flatMap(image => image.file ? [image.file] : []),
      ...filesToAdd
    ];
    if (exceedsProductUploadLimit(uploadedFiles)) {
      this.notifications.warning('Image size limit', 'The combined upload size must not exceed 4 MiB.');
      input.value = '';
      return;
    }

    filesToAdd.forEach(file => this.imagePreviews.push({
      file,
      url: URL.createObjectURL(file)
    }));

    if (files.length > availableSlots) {
      this.notifications.warning('Image limit', 'A product can have up to 5 images.');
    }

    this.productForm.get('images')?.setValue(this.imagePreviews.length ? this.imagePreviews : null);
    this.productForm.get('images')?.markAsTouched();
    input.value = '';
  }

  removeImage(index: number): void {
    const [image] = this.imagePreviews.splice(index, 1);
    if (image?.file) URL.revokeObjectURL(image.url);
    this.productForm.get('images')?.setValue(this.imagePreviews.length ? this.imagePreviews : null);
  }

  async deleteProduct(id: string): Promise<void> {
    const confirmed = await this.dialogService.confirm(
      'Delete product',
      'This product will be permanently removed. Do you want to continue?',
      'Delete product',
      'Cancel',
      'danger'
    );
    if (!confirmed) return;

    this.productService.deleteProduct(id).subscribe({
      next: () => {
        this.notifications.success('Product deleted', 'The product was removed successfully.');
        this.resetPagination();
      },
      error: error => {
        console.error(error);
        this.notifications.error('Delete failed', 'The product could not be deleted. Please try again.');
      }
    });
  }

  submit(): void {
    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      this.notifications.warning('Check the form', 'Complete the required fields and add at least one product image.');
      return;
    }
    if (this.imagePreviews.length < 1 || this.imagePreviews.length > 5) {
      this.notifications.warning('Images required', 'Add between 1 and 5 product images.');
      return;
    }

    this.submitting = true;
    const value = this.productForm.getRawValue();
    const formData = new FormData();
    formData.append('name', value.name.trim());
    formData.append('description', value.description.trim());
    formData.append('price', String(value.price));
    formData.append('category', value.category);
    formData.append('sectionType', value.sectionType);
    formData.append('sizes', JSON.stringify(value.sizes));

    const existingImages = this.imagePreviews.filter(image => !image.file).map(image => image.url);
    if (this.editingProduct) {
      formData.append('existingImages', JSON.stringify(existingImages));
    }
    this.imagePreviews.forEach(image => {
      if (image.file) formData.append('images', image.file);
    });

    const request = this.editingProduct
      ? this.productService.updateProduct(this.editingProduct._id, formData)
      : this.productService.createProduct(formData);

    request.subscribe({
      next: () => {
        const wasEditing = Boolean(this.editingProduct);
        this.submitting = false;
        this.releasePreviewUrls();
        this.modalOpen = false;
        this.editingProduct = null;
        this.notifications.success(
          wasEditing ? 'Product updated' : 'Product created',
          wasEditing ? 'Your product changes have been saved.' : 'Your new product is now in the catalog.'
        );
        this.resetPagination();
      },
      error: error => {
        this.submitting = false;
        console.error('Product save failed:', error);
        const message = error?.error?.message
          || error?.error?.errors?.map((item: { message?: string }) => item.message).filter(Boolean).join(' ')
          || 'The product could not be saved. Please review the details and try again.';
        this.notifications.error(
          'Save failed',
          message
        );
      }
    });
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.modalOpen) this.closeModal();
  }

  private buildForm(): void {
    this.productForm = this.fb.group({
      name: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(120)]],
      description: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(5000)]],
      price: [0, [Validators.required, Validators.min(0), Validators.max(100000000)]],
      category: ['', Validators.required],
      sectionType: ['', Validators.required],
      sizes: this.fb.array([]),
      images: [null, Validators.required]
    });
  }

  private releasePreviewUrls(): void {
    this.imagePreviews.forEach(image => {
      if (image.file) URL.revokeObjectURL(image.url);
    });
    this.imagePreviews = [];
  }
}

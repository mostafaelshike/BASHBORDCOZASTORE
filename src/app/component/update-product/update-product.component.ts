import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormArray, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ProductService } from '../../services/product.service';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NotificationService } from '../../services/notification.service';
import { LoadingShimmerComponent } from '../shared/loading-shimmer/loading-shimmer.component';
import { exceedsProductUploadLimit } from '../../services/product-image.utils';

interface PreviewImage {
  file?: File;
  url: string;
}

@Component({
  selector: 'app-update-product',
  templateUrl: './update-product.component.html',
  styleUrls: ['./update-product.component.css'],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, LoadingShimmerComponent]
})
export class UpdateProductComponent implements OnInit, OnDestroy {
  productForm!: FormGroup;
  productId = '';
  previewImages: PreviewImage[] = [];
  loading = true;
  loadError = false;
  submitting = false;

  readonly categories = ['Men', 'Women', 'Kids', 'Bag', 'Shoes', 'Watches'];
  readonly sectionTypes = ['Clothing', 'Accessories', 'Electronics'];
  readonly sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'];

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private route: ActivatedRoute,
    private router: Router,
    private notifications: NotificationService
  ) {}

  ngOnInit(): void {
    this.productId = this.route.snapshot.paramMap.get('id') || '';
    this.productForm = this.fb.group({
      name: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(120)]],
      description: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(5000)]],
      price: [0, [Validators.required, Validators.min(0), Validators.max(100000000)]],
      category: ['', Validators.required],
      sectionType: ['', Validators.required],
      sizes: this.fb.array([]),
      images: [null]
    });

    this.loadProduct(this.productId);
  }

  ngOnDestroy(): void {
    this.previewImages.forEach(img => {
      if (img.file) URL.revokeObjectURL(img.url);
    });
  }

  get sizesArray(): FormArray {
    return this.productForm.get('sizes') as FormArray;
  }

  onSizeChange(size: string, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    if (checked) {
      if (!this.sizesArray.value.includes(size)) {
        this.sizesArray.push(this.fb.control(size));
      }
    } else {
      const index = this.sizesArray.controls.findIndex(c => c.value === size);
      if (index >= 0) this.sizesArray.removeAt(index);
    }
  }

  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files || []);
    if (!files.length) return;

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

    const availableSlots = 5 - this.previewImages.length;
    const toAdd = files.slice(0, availableSlots);
    const uploadedFiles = [
      ...this.previewImages.flatMap(image => image.file ? [image.file] : []),
      ...toAdd
    ];
    if (exceedsProductUploadLimit(uploadedFiles)) {
      this.notifications.warning('Image size limit', 'The combined upload size must not exceed 4 MiB.');
      input.value = '';
      return;
    }

    toAdd.forEach(file => {
      this.previewImages.push({ file, url: URL.createObjectURL(file) });
    });

    if (files.length > availableSlots) {
      this.notifications.warning('Image limit', 'A product can have up to 5 images.');
    }
    input.value = '';
  }

  removeImage(index: number): void {
    const [removed] = this.previewImages.splice(index, 1);
    if (removed?.file) URL.revokeObjectURL(removed.url);
  }

  loadProduct(id: string): void {
    if (!id) {
      this.loading = false;
      this.loadError = true;
      return;
    }

    this.loading = true;
    this.loadError = false;
    this.productService.getProductById(id).subscribe({
      next: product => {
        this.productForm.patchValue({
          name: product.name || '',
          description: product.description || '',
          price: product.price ?? 0,
          category: product.category || '',
          sectionType: product.sectionType || ''
        });

        this.sizesArray.clear();
        (product.sizes || []).forEach((size: string) => this.sizesArray.push(this.fb.control(size)));
        this.previewImages = (product.images || []).map((url: string) => ({ url }));
        this.loading = false;
      },
      error: err => {
        console.error('Failed to load product:', err);
        this.loading = false;
        this.loadError = true;
        this.notifications.error('Load failed', 'Could not load product details.');
      }
    });
  }

  submit(): void {
    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      this.notifications.warning('Validation', 'Please complete the required fields before updating the product.');
      return;
    }
    if (!this.previewImages.length) {
      this.notifications.warning('Images required', 'Keep or upload at least one product image.');
      return;
    }

    this.submitting = true;
    const val = this.productForm.getRawValue();
    const formData = new FormData();
    formData.append('name', String(val.name).trim());
    formData.append('description', String(val.description).trim());
    formData.append('price', String(val.price));
    formData.append('category', val.category);
    formData.append('sectionType', val.sectionType);

    formData.append('sizes', JSON.stringify(val.sizes));

    this.previewImages.forEach(img => {
      if (img.file) formData.append('images', img.file);
    });

    const existingImages = this.previewImages
      .filter(img => !img.file)
      .map(img => img.url);
    formData.append('existingImages', JSON.stringify(existingImages));

    this.productService.updateProduct(this.productId, formData).subscribe({
      next: () => {
        this.submitting = false;
        this.notifications.success('Product updated', 'The product was updated successfully.');
        this.router.navigate(['/product']);
      },
      error: err => {
        this.submitting = false;
        console.error('Update error:', err);
        const message = err?.error?.message
          || err?.error?.errors?.map((item: { message?: string }) => item.message).filter(Boolean).join(' ')
          || 'The product could not be updated. Please try again.';
        this.notifications.error('Update failed', message);
      }
    });
  }
}

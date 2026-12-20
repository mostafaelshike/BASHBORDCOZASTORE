import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormArray, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ProductService } from '../../services/product.service';
import { Router, RouterLink } from '@angular/router';
import { NotificationService } from '../../services/notification.service';
import { exceedsProductUploadLimit } from '../../services/product-image.utils';

interface PreviewImage {
  file: File;
  url: string;
}

@Component({
  selector: 'app-creat-product',
  templateUrl: './creat-product.component.html',
  styleUrls: ['./creat-product.component.css'],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink]
})
export class CreatProductComponent implements OnInit, OnDestroy {
  productForm!: FormGroup;
  previewImages: PreviewImage[] = [];
  submitting = false;

  readonly categories = ['Men', 'Women', 'Kids', 'Bag', 'Shoes', 'Watches'];
  readonly sectionTypes = ['Clothing', 'Accessories', 'Electronics'];
  readonly sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'];

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private router: Router,
    private notifications: NotificationService
  ) {}

  ngOnInit(): void {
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

  ngOnDestroy(): void {
    this.previewImages.forEach(img => URL.revokeObjectURL(img.url));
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
    if (exceedsProductUploadLimit([
      ...this.previewImages.map(image => image.file),
      ...toAdd
    ])) {
      this.notifications.warning('Image size limit', 'The combined upload size must not exceed 4 MiB.');
      input.value = '';
      return;
    }

    toAdd.forEach(file => {
      this.previewImages.push({ file, url: URL.createObjectURL(file) });
    });

    if (files.length > availableSlots) {
      this.notifications.warning('Image limit', 'You can upload up to 5 images per product.');
    }

    this.productForm.patchValue({ images: this.previewImages.length ? this.previewImages : null });
    this.productForm.get('images')?.markAsTouched();
    input.value = '';
  }

  removeImage(index: number): void {
    const [removed] = this.previewImages.splice(index, 1);
    if (removed) URL.revokeObjectURL(removed.url);
    this.productForm.patchValue({ images: this.previewImages.length ? this.previewImages : null });
    this.productForm.get('images')?.markAsTouched();
    this.productForm.get('images')?.updateValueAndValidity();
  }

  submit(): void {
    if (this.productForm.invalid || !this.previewImages.length) {
      this.productForm.markAllAsTouched();
      this.notifications.warning('Validation', 'Please fill all required fields and add at least one product image.');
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
    this.previewImages.forEach(img => formData.append('images', img.file));

    this.productService.createProduct(formData).subscribe({
      next: () => {
        this.submitting = false;
        this.notifications.success('Product created', 'The product was created successfully.');
        this.router.navigate(['/product']);
      },
      error: err => {
        this.submitting = false;
        console.error('Create error:', err);
        const message = err?.error?.message
          || err?.error?.errors?.map((item: { message?: string }) => item.message).filter(Boolean).join(' ')
          || 'The product could not be created. Please try again.';
        this.notifications.error('Create failed', message);
      }
    });
  }
}

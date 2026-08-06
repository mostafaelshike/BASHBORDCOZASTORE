import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormArray, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ProductService } from '../../services/product.service';
import { ActivatedRoute, Router } from '@angular/router';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-update-product',
  templateUrl: './update-product.component.html',
  styleUrls: ['./update-product.component.css'],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule]
})
export class UpdateProductComponent implements OnInit {
  productForm!: FormGroup;
  productId!: string;
  previewImages: { file?: File; url: string }[] = [];
  submitting = false;

  categories = ["Men", "Women", "Kids", "Bag", "Shoes", "Watches"];
  sectionTypes = ["Clothing", "Accessories", "Electronics"];
  sizes = ["XS", "S", "M", "L", "XL", "XXL", "3XL"];

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private route: ActivatedRoute,
    private router: Router,
    private notifications: NotificationService
  ) {}

  ngOnInit(): void {
    this.productId = this.route.snapshot.paramMap.get('id')!;
    this.productForm = this.fb.group({
      name: ['', Validators.required],
      description: ['', Validators.required],
      price: [0, [Validators.required, Validators.min(0)]],
      category: ['', Validators.required],
      sectionType: ['', Validators.required],
      sizes: this.fb.array([]),
      images: [null] // للملفات الجديدة فقط
    });

    this.loadProduct(this.productId);
  }

  get sizesArray() {
    return this.productForm.get('sizes') as FormArray;
  }

  onSizeChange(size: string, event: any) {
    if (event.target.checked) this.sizesArray.push(this.fb.control(size));
    else {
      const index = this.sizesArray.controls.findIndex(c => c.value === size);
      if (index >= 0) this.sizesArray.removeAt(index);
    }
  }

  onFileChange(event: any) {
    const files = event.target.files as FileList;
    if (files && files.length) {
      Array.from(files).forEach(file => {
        this.previewImages.push({ file, url: URL.createObjectURL(file) });
      });
    }
  }

  removeImage(index: number) {
    // حذف الصورة سواء كانت قديمة أو جديدة
    this.previewImages.splice(index, 1);
  }

  loadProduct(id: string) {
    this.productService.getProductById(id).subscribe(product => {
      this.productForm.patchValue({
        name: product.name,
        description: product.description,
        price: product.price,
        category: product.category,
        sectionType: product.sectionType
      });

      product.sizes?.forEach((size: string) => this.sizesArray.push(this.fb.control(size)));

      // تحميل الصور القديمة فقط كـ روابط
      this.previewImages = product.images.map((url: string) => ({ url }));
    });
  }

  submit() {
    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      this.notifications.warning('Validation', 'Please complete the required fields before updating the product.');
      return;
    }

    this.submitting = true;
    const formData = new FormData();
    formData.append('name', this.productForm.value.name);
    formData.append('description', this.productForm.value.description);
    formData.append('price', this.productForm.value.price.toString());
    formData.append('category', this.productForm.value.category);
    formData.append('sectionType', this.productForm.value.sectionType);

    this.productForm.value.sizes.forEach((size: string) => formData.append('sizes', size));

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
        this.notifications.error('Update failed', 'The product could not be updated. Please try again.');
      }
    });
  }
}

import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProductsService } from '../../../core/services/products.service';
import { ToastService } from '../../../core/services/toast.service';
import { Product } from '../../../core/models/product.model';

@Component({
  selector: 'app-product-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './product-modal.component.html',
  styleUrls: ['./product-modal.component.css']
})
export class ProductModalComponent implements OnInit {
  @Input() product: Product | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() saved = new EventEmitter<void>();

  productForm: FormGroup;
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private productsService: ProductsService,
    private toast: ToastService
  ) {
    this.productForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      category: ['', Validators.required],
      price: [0, [Validators.required, Validators.min(0)]],
      stock: [0, [Validators.required, Validators.min(0)]]
    });
  }

  ngOnInit(): void {
    if (this.product) {
      this.productForm.patchValue({
        name: this.product.name,
        category: this.product.category,
        price: typeof this.product.price === 'string' ? parseFloat(this.product.price) : this.product.price,
        stock: this.product.stock
      });
    }
  }

  onSubmit(): void {
    if (this.productForm.valid) {
      this.isLoading = true;
      const request = this.product
        ? this.productsService.updateProduct(this.product.id, this.productForm.value)
        : this.productsService.createProduct(this.productForm.value);

      request.subscribe({
        next: () => {
          this.toast.success(this.product ? 'Producto actualizado correctamente' : 'Producto creado correctamente');
          this.saved.emit();
        },
        error: (error) => {
          this.toast.error(error.error?.message || 'Error al guardar producto');
          this.isLoading = false;
        }
      });
    }
  }

  onClose(): void {
    this.close.emit();
  }
}

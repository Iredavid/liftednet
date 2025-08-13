import { Component, signal, computed, inject, OnInit, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormArray, ValidatorFn, AbstractControl, ValidationErrors } from '@angular/forms';
import { ProductService } from '../../../shared/services/product.service';
import { Product } from '../../../shared/models/product.model';

enum ProductStatus {
  Active = 'active',
  Inactive = 'inactive',
  OutOfStock = 'out-of-stock',
  LowStock = 'low-stock'
}

@Component({
  selector: 'app-product-management',
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './product-management.html',
  styleUrl: './product-management.scss'
})
export class ProductManagement implements OnInit {
  // Signals for component state
  private _searchTerm = signal('');
  private _selectedCategory = signal('all');
  private _selectedStatus = signal('all');
  private _viewMode = signal<'table' | 'grid'>('table');
  private _selectedProducts = signal<string[]>([]);
  private _showAddModal = signal(false);
  private _showEditModal = signal(false);
  private _currentProduct = signal<Product | null>(null);
  private _isSaving = signal(false);
  // features: any[] = [];
  productService = inject(ProductService);
  fb = inject(FormBuilder);

  // Form
  productForm: FormGroup;

  // Public readonly signals
  searchTerm = this._searchTerm.asReadonly();
  selectedCategory = this._selectedCategory.asReadonly();
  selectedStatus = this._selectedStatus.asReadonly();
  viewMode = this._viewMode.asReadonly();
  selectedProducts = this._selectedProducts.asReadonly();
  showAddModal = this._showAddModal.asReadonly();
  showEditModal = this._showEditModal.asReadonly();
  currentProduct = this._currentProduct.asReadonly();
  isSaving = this._isSaving.asReadonly();

  constructor() {
    effect(() => {
      console.log( this.filteredProducts());
    })
    this.productForm = this.fb.group({
      name: ['', [Validators.required]],
      description: ['', [Validators.required]],
      price: [0, [Validators.required, Validators.min(1000)]],
      category: ['', [Validators.required]],
      stockQuantity: [0, [Validators.required, Validators.min(1)]],
      inStock: [false],
      shortDescription: ['', [Validators.required]],
      tags: ['', [Validators.required]],
      originalPrice: [0, [Validators.required, Validators.min(1000)]],
      isOnSale: [false, [Validators.required]],
      isFeatured: [false],
      features: this.fb.array([], [this.minLengthArray(1)]),
      specifications: this.fb.array([], [this.minLengthArray(1)]),
      images: this.fb.array([], [this.minLengthArray(1)]),
    });
  }
  async ngOnInit(){
    await this.productService.getProducts();
    console.log(this.productService.products());
    
  }
  // Custom validator to ensure FormArray has minimum length
  minLengthArray(min: number): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (control instanceof FormArray) {
        return control.length >= min ? null : { minLengthArray: { min, actual: control.length } };
      }
      return null;
    };
  }

  // Getter for images FormArray
  get imagesArray(): FormArray {
    return this.productForm.get('images') as FormArray;
  }


  addFeature(): void {
    this.featuresArray.push(this.fb.control(''));
  }
  // Handle file selection
  onFileSelect(event: any): void {
    const files = event.target.files;
    if (files && files.length > 0) {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        this.addImageToForm(file);
      }
    }
    // Reset the input
    event.target.value = '';
  }
  // Add image to FormArray
  private addImageToForm(file: File): void {
    const reader = new FileReader();
    reader.onload = (e: any) => {
      const imageGroup = this.fb.group({
        url: [e.target.result], // Base64 URL for preview
        file: [file], // Actual file object
        name: [file.name],
      });
      this.imagesArray.push(imageGroup);
    };
    reader.readAsDataURL(file);
  }
  // Remove image from FormArray
  removeImage(index: number): void {
    this.imagesArray.removeAt(index);
  }

  removeFeature(index: number): void {
    this.featuresArray.removeAt(index);
  }

  get specifications(): FormArray {
    return this.productForm.get('specifications') as FormArray;
  }
  addSpec(): void {
    this.specifications.push(this.fb.group({
      name: ['', Validators.required],
      value: ['', Validators.required]
    }));
    console.log(this.productForm.valid);

  }

  removeSpec(index: number): void {
    this.specifications.removeAt(index);
  }


  // Getter for the FormArray
  get featuresArray(): FormArray {
    return this.productForm.get('features') as FormArray;
  }
  // Computed values
  products = signal<any>( this.productService.products());
  categories = signal<any>( this.productService.categories);

  filteredProducts = computed(() => {
    let filtered = this.products();
    const searchTerm = this._searchTerm().toLowerCase();
    const selectedCategory = this._selectedCategory();
    const selectedStatus = this._selectedStatus();

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter((product: { name: string; description: string; }) =>
        product.name.toLowerCase().includes(searchTerm) ||
        product.description.toLowerCase().includes(searchTerm)
      );
    }

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter((product: { category: { id: string; }; }) => product.category.id === selectedCategory);
    }

    // Filter by status
    if (selectedStatus !== 'all') {
      filtered = filtered.filter((product: Product) => {
        const status = this.getProductStatus(product);
        return status === selectedStatus;
      });
    }

    return filtered;
  });

  // Modal state methods
  isEditMode(): boolean {
    return this._currentProduct() !== null;
  }

  openProductModal() {
    this._showAddModal.set(true);
  }

  closeProductModal() {
    this._showAddModal.set(false);
    this._showEditModal.set(false);
    this._currentProduct.set(null);
    this.productForm.reset();
  }

  // Search and filter methods
  updateSearchTerm(term: string) {
    this._searchTerm.set(term);
  }

  updateCategoryFilter(category: string) {
    this._selectedCategory.set(category);
  }

  updateStatusFilter(status: string) {
    this._selectedStatus.set(status);
  }

  setViewMode(mode: 'table' | 'grid') {
    this._viewMode.set(mode);
  }

  // Selection methods
  toggleProductSelection(productId: string) {
    const selected = this._selectedProducts();
    if (selected.includes(productId)) {
      this._selectedProducts.set(selected.filter(id => id !== productId));
    } else {
      this._selectedProducts.set([...selected, productId]);
    }
  }

  toggleSelectAll() {
    const allSelected = this.filteredProducts().length === this._selectedProducts().length;
    if (allSelected) {
      this._selectedProducts.set([]);
    } else {
      this._selectedProducts.set(this.filteredProducts().map((p: { id: any; }) => p.id));
    }
  }

  isProductSelected(productId: string) {
    // return this._selectedProducts().includes(productId);
  }

  isAllSelected(): boolean {
    return this.filteredProducts().length > 0 &&
      this.filteredProducts().length === this._selectedProducts().length;
  }

  // Modal methods
  openAddModal() {
    this._currentProduct.set(null);
    this._showAddModal.set(true);
  }

  openEditModal(product: Product) {
    this._currentProduct.set(product);
    this._showEditModal.set(true);
    this.productForm.patchValue({
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category.id,
      stockQuantity: product.stockQuantity,
      inStock: product.inStock
    });
  }

  closeModals() {
    this._showAddModal.set(false);
    this._showEditModal.set(false);
    this._currentProduct.set(null);
  }

  // Product Status Helper
  getProductStatus(product: Product): string {
    if (!product.inStock || product.stockQuantity === 0) {
      return ProductStatus.OutOfStock;
    } else if (product.stockQuantity <= 5) {
      return ProductStatus.LowStock;
    } else {
      return ProductStatus.Active;
    }
  }

  getStatusClass(product: Product): string {
    const status = this.getProductStatus(product);
    switch (status) {
      case ProductStatus.Active: return 'status-active';
      case ProductStatus.LowStock: return 'status-warning';
      case ProductStatus.OutOfStock: return 'status-danger';
      default: return 'status-inactive';
    }
  }

  getStatusText(product: Product): string {
    const status = this.getProductStatus(product);
    switch (status) {
      case ProductStatus.Active: return 'Active';
      case ProductStatus.LowStock: return 'Low Stock';
      case ProductStatus.OutOfStock: return 'Out of Stock';
      default: return 'Inactive';
    }
  }

  // Category Helper
  getCategoryName(categoryId: string): string {
    const category = this.categories().find((c: { id: string; }) => c.id === categoryId);
    return category ? category.name : categoryId;
  }

  // Placeholder methods for future implementation
  async saveProduct() {
    if (this.productForm.valid) {
      this._isSaving.set(true);
      const productData = this.productForm.value;
      console.log(productData);
      await this.productService.addProducts(productData);
      this._isSaving.set(false);
      this.productForm.reset();
      setTimeout(() => {
        this.closeModals();
      }, 1000);
    }
  }


  duplicateProduct(product: Product) {
    console.log('Duplicate product functionality would be implemented here', product);
  }

  deleteProduct(product: Product) {
    if (confirm(`Are you sure you want to delete "${product.name}"?`)) {
      console.log('Delete product functionality would be implemented here', product);
    }
  }

  bulkUpdateStatus(status: string) {
    console.log('Bulk update status functionality would be implemented here', status);
    this._selectedProducts.set([]);
  }

  bulkDelete() {
    if (confirm(`Are you sure you want to delete ${this._selectedProducts().length} products?`)) {
      console.log('Bulk delete functionality would be implemented here');
      this._selectedProducts.set([]);
    }
  }

  // Utility methods
  formatPrice(price: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  }

  formatDate(date: string | Date): string {
    return new Date(date).toLocaleDateString();
  }
}


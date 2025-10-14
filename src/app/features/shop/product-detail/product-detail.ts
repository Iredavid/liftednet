import { Component, OnInit, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { ProductService } from '../../../shared/services/product.service';
import { Product, ProductCategory } from '../../../shared/models/product.model';
import { ProductCard } from '../../../shared/components/product-card/product-card';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, } from '@angular/forms';
import { DataService } from '../../../core/services/data';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-product-detail',
  imports: [CommonModule, RouterModule, ProductCard,ReactiveFormsModule],
  templateUrl: './product-detail.html',
  styleUrl: './product-detail.scss'
})
export class ProductDetail implements OnInit {
  snackBar = inject(MatSnackBar);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private productService = inject(ProductService);
  showModal : boolean = false;
  fb = inject(FormBuilder);
  requestForm: FormGroup;
  isProcessing: boolean = false;
  isEditMode: boolean = false;
  currentStep: number = 1;
  isSubmitted: boolean = false;
  successMessage: boolean = false;
  dataService=inject(DataService);

   constructor(){
    this.requestForm = this.fb.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      phone: [''],
      message: ['', [Validators.required]]
    });
   }
  closeModal(){
    this.showModal = false;
  }
  onSubmit() {
    this.isSubmitted = true;
    
    if (this.requestForm.valid) {
      const formData = this.requestForm.value;
      
    // Prepare the email content
    const emailContent = {
      html: `
        <html>
          <head></head>
          <body>
            <h1>Request for Product: ${this.product()?.name}</h1>
            <p><strong>Name:</strong> ${formData.name}</p>
            <p><strong>From:</strong> ${formData.email}</p>
            <p><strong>Message:</strong> ${formData.message}</p>
          </body>
        </html>
      `,
      text: `Name:${formData.name}\nEmail: ${formData.email}\nMessage: ${formData.message}`,
      subject: 'Product Request',    
     }
     this.dataService.writeToMailCollection('info@liftednetcom.com', emailContent).then(() => {
      this.resetForm();
    });
    }
    
    this.handleSuccess();

  }
  showSuccessToast() {
    this.snackBar.open('Request Sent!', 'Close', {
      duration: 5000,
      panelClass: ['snackbar-success'],
       horizontalPosition: 'center',
       verticalPosition: 'top'
    });
  }

  showErrorToast() {
    this.snackBar.open('Error message!', 'Dismiss', {
      duration: 5000,
      panelClass: ['error-toast']
    });
  }


  handleSuccess() {
    this.showSuccessToast() 
    this.successMessage = true;
    setTimeout(() => {
      this.resetForm();
    }, 3000);
    this.closeModal();
  }

  handleError(error: any) {
    console.error('Error submitting form:', error);
    // You could show an error message to the user here
  }

  resetForm() {
    this.requestForm.reset();
    this.isSubmitted = false;
    this.successMessage = false;
  }

  onCancel() {
    this.resetForm();
  }

  // Signals for reactive state management
  product = signal<any>(null);
  selectedImageIndex = signal(0);
  quantity = signal(1);
  activeTab = signal(0);
  isAddingToCart = signal(false);
  error = signal<string | null>(null);

  // Computed values
  selectedImage = computed(() => {
    const prod = this.product();
    if (!prod || !prod.images || prod.images.length === 0) {
      return '/assets/images/placeholder-product.jpg';
    }
    return prod.images[this.selectedImageIndex()] || prod.images[0];
  });

  relatedProducts = computed(() => {
    const currentProduct = this.product();
    if (!currentProduct) return [];
    
    return this.productService.products()
      .filter((p: { id: string; category: ProductCategory; }) => p.id !== currentProduct.id && p.category === currentProduct.category)
      .slice(0, 4);
  });

  tabs: any = [
    { title: 'Description', content: 'description' },
    { title: 'Specifications', content: 'specifications' },
    { title: 'Reviews', content: 'reviews' }
  ];

  ngOnInit() {
    this.route.params.subscribe(params => {
      const productId = params['id'];
      if (productId) {
        this.loadProduct(productId);
      }
    });
  }




  private loadProduct(id: string) {
    
    const product = this.productService.getProductById(id);
    if (product) {
      console.log('Product found:', product.then((product) => {
        console.log('Product:', product);
        this.product.set(product);
      }));
      this.error.set(null);
    } else {
      this.error.set('Product not found');
    }
  }

  selectImage(index: number) {
    this.selectedImageIndex.set(index);
  }

  increaseQuantity() {
    const current = this.quantity();
    const maxStock = this.product()?.stockQuantity || 1;
    if (current < maxStock) {
      this.quantity.set(current + 1);
    }
  }

  decreaseQuantity() {
    const current = this.quantity();
    if (current > 1) {
      this.quantity.set(current - 1);
    }
  }

  updateQuantity(event: Event) {
    const target = event.target as HTMLInputElement;
    const value = parseInt(target.value, 10);
    const maxStock = this.product()?.stockQuantity || 1;
    
    if (value >= 1 && value <= maxStock) {
      this.quantity.set(value);
    }
  }

  reqProduct() {
    const product = this.product();
    if (!product) return;
    this.showModal = true;



    // this.isAddingToCart.set(true);
    
    // Simulate API call delay

    // setTimeout(() => {
    //   this.productService.addToCart(product, this.quantity());
    //   this.isAddingToCart.set(false);
      
    //   // Show success message (you can implement a toast service)
    //   console.log(`Added ${this.quantity()} x ${product.name} to cart`);
    // }, 500);

  }

  
     


    
  

  buyNow() {
    // this.addToCart();
    // Navigate to checkout after adding to cart
    setTimeout(() => {
      this.router.navigate(['/shop/checkout']);
    }, 600);
  }

  setActiveTab(index: number) {
    this.activeTab.set(index);
  }

  getStarArray(rating: number): number[] {
    return Array.from({ length: 5 }, (_, i) => i + 1);
  }

  getStockClass(stock: number): string {
    if (stock === 0) return 'out-of-stock';
    if (stock <= 5) return 'low-stock';
    return 'in-stock';
  }

  getStockText(stock: number): string {
    if (stock === 0) return 'Out of Stock';
    if (stock <= 5) return `Only ${stock} left in stock`;
    return 'In Stock';
  }

  getSpecificationEntries(specs: any): { key: string; value: string }[] {
    if (!specs) return [];
    return Object.entries(specs).map(([key, value]) => ({
      key: key.charAt(0).toUpperCase() + key.slice(1),
      value: String(value)
    }));
  }

  onRelatedProductAddToCart(product: Product) {
    this.productService.addToCart(product, 1);
  }

  onViewRelatedProduct(product: Product) {
    this.router.navigate(['/shop/product', product.id]);
  }
}

import { Component, OnInit, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { ProductService } from '../../../shared/services/product.service';
import { Product, CartItem } from '../../../shared/models/product.model';
import { ProductCard } from '../../../shared/components/product-card/product-card';

@Component({
  selector: 'app-cart',
  imports: [CommonModule, RouterModule, ProductCard],
  templateUrl: './cart.html',
  styleUrl: './cart.scss'
})
export class Cart implements OnInit {
  private router = inject(Router);
  private productService = inject(ProductService);

  // Signals for reactive state management
  cartItems = computed(() => this.productService.cartItems());
  recentlyViewed = computed(() => this.productService.recentlyViewed().slice(0, 4));
  recommendedProducts = computed(() => {
    const cartCategories = this.cartItems().map((item: { product: { category: any; }; }) => item.product.category);
    return this.productService.products()
      .filter((product: { category: any; id: any; }) => 
        cartCategories.includes(product.category) && 
        !this.cartItems().some((item: { product: { id: any; }; }) => item.product.id === product.id)
      )
      .slice(0, 4);
  });

  // Cart configuration
  readonly taxRate = 0.08; // 8% tax
  readonly shippingCost = 9.99;
  readonly freeShippingThreshold = 75;

  ngOnInit() {
    // Any initialization logic
  }

  // Quantity management
  increaseQuantity(productId: string) {
    const item = this.cartItems().find((item: { product: { id: string; }; }) => item.product.id === productId);
    if (item && item.quantity < item.product.stockQuantity) {
      this.productService.updateCartItemQuantity(productId, item.quantity + 1);
    }
  }

  decreaseQuantity(productId: string) {
    const item = this.cartItems().find((item: { product: { id: string; }; }) => item.product.id === productId);
    if (item && item.quantity > 1) {
      this.productService.updateCartItemQuantity(productId, item.quantity - 1);
    }
  }

  removeFromCart(productId: string) {
    this.productService.removeFromCart(productId);
  }

  // Cart calculations
  getItemTotal(item: CartItem): string {
    return (item.product.price * item.quantity).toFixed(2);
  }

  getTotalItems(): number {
    return this.cartItems().reduce((total: any, item: { quantity: any; }) => total + item.quantity, 0);
  }

  getSubtotal(): number {
    return this.cartItems().reduce((total: number, item: { product: { price: number; }; quantity: number; }) => 
      total + (item.product.price * item.quantity), 0
    );
  }

  getShipping(): number {
    return this.getSubtotal() >= this.freeShippingThreshold ? 0 : this.shippingCost;
  }

  getTax(): string {
    return (this.getSubtotal() * this.taxRate).toFixed(2);
  }

  getTotal(): string {
    const subtotal = this.getSubtotal();
    const shipping = this.getShipping();
    const tax = parseFloat(this.getTax());
    return (subtotal + shipping + tax).toFixed(2);
  }

  // Navigation
  proceedToCheckout() {
    if (this.cartItems().length > 0) {
      this.router.navigate(['/shop/checkout']);
    }
  }

  continueShopping() {
    this.router.navigate(['/shop']);
  }

  // Product interactions
  onProductAddToCart(product: Product) {
    this.productService.addToCart(product, 1);
  }

  onViewProduct(product: Product) {
    this.router.navigate(['/shop/product', product.id]);
  }

  // Utility functions
  trackByItemId(index: number, item: CartItem): string {
    return item.product.id;
  }
}

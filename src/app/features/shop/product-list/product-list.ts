import { Component, ElementRef, HostListener, OnInit, ViewChild, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ProductService } from '../../../shared/services/product.service';
import { ProductCard } from '../../../shared/components/product-card/product-card';
import { Product } from '../../../shared/models/product.model';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-product-list',
  imports: [CommonModule, ProductCard,FormsModule],
  templateUrl: './product-list.html',
  styleUrl: './product-list.scss'
})
export class ProductList implements OnInit {
  productService = inject(ProductService);
  private router = inject(Router);
  isFilter: boolean = false
  isLoading: boolean = false;
   error = signal<unknown | boolean>(false);
  
  @ViewChild('filterPanel') filterPanel!: ElementRef;

  async ngOnInit(){
    try{
    this.isLoading = true;
    await this.productService.getProducts(); 
    this.isLoading = false;
    } catch(error) {
      this.isLoading = false;
      this.error.set(true);
      this.error.set(error);
    }
   }
  isMobileView = window.matchMedia('(max-width: 768px)').matches;

  // Update on window resize
  @HostListener('window:resize')
  onResize() {
    this.isMobileView = window.matchMedia('(max-width: 768px)').matches;
  }
  
  // Modify scroll handler
  @HostListener('window:scroll')
  onScroll() {
    if (this.isFilter && !this.isMobileView) {
      this.isFilter = false;
    }
  }
    // Close filter when clicking outside
    @HostListener('document:click', ['$event'])
    onClick(event: MouseEvent) {
      if (this.isFilter && this.filterPanel?.nativeElement?.contains(event.target as Node) === false){
        this.isFilter = false;
      }
    }
  onFilterClick() {
    this.isFilter! = !this.isFilter;
  }

  trackByProductId(index: number, product: Product): string {
    return product.id;
  }


  onCategoryChange(categoryName: string, event: Event): void {    
    const target = event.target as HTMLInputElement;
    if(target.checked ){
      this.productService.updateFilter({
        categories: categoryName
      });      
    }
  }

  onPriceRangeChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    
    const maxPrice = target.value;
    
    this.productService.updateFilter({
      priceRange: {
        min: 0,
        max: Number(maxPrice)
      }
    });
  }

  onStockFilterChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.productService.updateFilter({
      inStockOnly: target.checked
    });
  }

  onRatingFilterChange(rating: number): void {
    const currentRating = this.productService.filter().rating;
    this.productService.updateFilter({
      rating: currentRating === rating ? 0 : rating
    });
  }

  onSortChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    const [field, direction] = target.value.split('-');
    this.productService.updateSort({
      field: field as any,
      direction: direction as 'asc' | 'desc'
    });
  }

  clearFilters(): void {
    this.productService.clearFilters();
  }

  retryLoad(): void {
    this.productService.getProducts();
  }

  onProductClick(product: Product): void {
    this.router.navigate(['/shop/product', product.id]);
  }

  onAddToCart(product: Product): void {
    this.productService.addToCart(product);
    // Could show a toast notification here
  }

  onQuickView(product: Product): void {
    // Could open a modal with product details
  }
}

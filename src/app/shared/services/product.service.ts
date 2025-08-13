import { Injectable, signal, computed, inject, effect } from '@angular/core';
import { collection, doc, Firestore, getDocs, setDoc } from '@angular/fire/firestore';
import { Storage, ref, uploadBytesResumable, getDownloadURL, uploadBytes } from '@angular/fire/storage';
@Injectable({
  providedIn: 'root'
})
export class ProductService {
  // Product state
  // products = signal<any[]>([]);
  // categories = signal<any[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);
  db = inject(Firestore);
  storage = inject(Storage)

  // Mock categories
  categories = [
    { id: 'networking', name: 'Networking Equipment', slug: 'networking' },
    { id: 'security', name: 'Security Solutions', slug: 'security' },
    { id: 'printing', name: 'Printing Solutions', slug: 'printing' },
    { id: 'software', name: 'Software & Licenses', slug: 'software' },
    { id: 'accessories', name: 'Accessories', slug: 'accessories' }
  ];

  products = signal<any[]>([]);



  async getProducts() {
    const querySnapshot = await getDocs(collection(this.db, "products"));
    this.products.set( querySnapshot.docs.map(doc => ({ ...doc.data(), category: this.categories.find(c => c.id === doc.data()['categoryId']) || doc.data()['category'] })));
    
    console.log(this.products());
    return this.products()

}

 // Simple upload method
 async uploadImage(file: File, path: string): Promise < string > {
  const storageRef = ref(this.storage, `productsImg/${path}`);
  const snapshot = await uploadBytes(storageRef, file);
  return await getDownloadURL(snapshot.ref);
}


async addProducts(products: any) {
  try {
    const images = products.images;
    // Method 1: Using Promise.all (recommended - uploads in parallel)
    const imageUploadPromises = images.map(async (image: any, index: number) => {
      const path = `${products.name}/${Date.now()}_${index}_${image.name}`;
      const url = await this.uploadImage(image.file, path);
      return url;
    });
    const imgLinks = await Promise.all(imageUploadPromises);
    const docRef = doc(collection(this.db, 'products'));
    const productId = docRef.id;
    await setDoc(docRef, {
      id: productId,
      name: products.name,
      description: products.description,
      shortDescription: products.shortDescription,
      price: products.price,
      originalPrice: products.originalPrice,
      category: products.category,
      images: imgLinks,
      features: products.features,
      specifications: products.specifications,
      inStock: products.inStock,
      stockQuantity: products.stockQuantity,
      rating: 4.8,
      reviewCount: 124,
      tags: products.tags,
      isOnSale: products.isOnSale,
      isFeatured: products.isFeatured,
    });
    console.log('Product added successfully with ID:', productId);
    return productId;
  } catch (error) {
    console.error('Error adding product:', error);
    throw error;
  }
}

  // Cart state
  private _cartItems = signal<any>([]);

  // Recently viewed products
  private _recentlyViewed = signal<any>([]);

  // Filter and sort state
  private _filter = signal<any>({
  categories: [],
  priceRange: { min: 0, max: 10000 },
  inStockOnly: false,
  rating: 0,
  tags: []
});
  private _sort = signal<any>({ field: 'name', direction: 'asc' });

// Public readonly signals
// products = this._products.asReadonly();
// categories = this._categories.asReadonly();
// loading = this._loading.asReadonly();
// error = this._error.asReadonly();
cartItems = this._cartItems.asReadonly();
filter = this._filter.asReadonly();
sort = this._sort.asReadonly();
recentlyViewed = this._recentlyViewed.asReadonly();

constructor() {
  // this.loadMockData();
  this.loadCartFromStorage();
  effect(() => {
    this.saveCartToStorage();
    this.sortedProducts()
    console.log(this.sortedProducts());
    console.log(this.filteredProducts());
    

    
  });
}

// Computed values
filteredProducts = computed(() => {
  const currentProducts = this.products();
  const currentFilter = this._filter();

  return currentProducts.filter(p => {
    // Filter by categories
    if (currentFilter.categories.length > 0 && 
        !currentFilter.categories.includes(p.category?.id)) {
      return false;
    }

    // Filter by price range
    if (p.price < currentFilter.priceRange?.min || 
        p.price > currentFilter.priceRange?.max) {
      return false;
    }

    // Filter by stock
    if (currentFilter.inStockOnly && !p.inStock) {
      return false;
    }

    // Filter by rating
    if (currentFilter.rating > 0 && p.rating < currentFilter.rating) {
      return false;
    }

    // Filter by tags
    if (currentFilter.tags?.length > 0 && 
        (!p.tags || !currentFilter.tags.some((tag: any) => p.tags.includes(tag)))) {
      return false;
    }

    return true;
  });
});

sortedProducts = computed(() => {
  const products = [...this.filteredProducts()];
  const currentSort = this._sort();

  return products.sort((a, b) => {
    let comparison = 0;

    switch (currentSort.field) {
      case 'name':
        comparison = a.name.localeCompare(b.name);
        break;
      case 'price':
        comparison = a.price - b.price;
        break;
      case 'rating':
        comparison = a.rating - b.rating;
        break;
      case 'newest':
        comparison = a.isNew ? -1 : 1;
        break;
    }

    return currentSort.direction === 'desc' ? -comparison : comparison;
  });
});

cart = computed<any>(() => {
  const items = this._cartItems();
  const subtotal = items.reduce((sum: number, item: { product: { price: number; }; quantity: number; }) =>
    sum + (item.product.price * item.quantity), 0
  );
  const tax = subtotal * 0.075; // 7.5% tax
  const shipping = subtotal > 500 ? 0 : 50; // Free shipping over $500
  const total = subtotal + tax + shipping;

  return {
    items,
    subtotal,
    tax,
    shipping,
    total
  };
});

cartItemCount = computed(() =>
  this._cartItems().reduce((sum: any, item: { quantity: any; }) => sum + item.quantity, 0)
);

  // Product methods
  async loadProducts(): Promise < void> {
  this.loading.set(true);
  this.error.set(null);

  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    // In real app, this would be an HTTP call
    // this.loadMockData();
  } catch(error) {
    this.error.set('Failed to load products');
  } finally {
    this.loading.set(false);
  }
}

getProductById(id: string) {
  return this.products().find((p: { id: string; }) => p.id === id);
}

// Filter methods
updateFilter(filter: Partial<any>): void {
  this._filter.update(current => ({ ...current, ...filter }));
}

clearFilters(): void {
  this._filter.set({
    categories: [],
    priceRange: { min: 0, max: 10000 },
    inStockOnly: false,
    rating: 0,
    tags: []
  });
}

// Sort methods
updateSort(sort: any): void {
  this._sort.set(sort);
}

// Cart methods
addToCart(product: any, quantity: number = 1): void {
  this._cartItems.update(items => {
    const existingItem = items.find((item: { product: { id: string; }; }) => item.product.id === product.id);

    if (existingItem) {
      return items.map((item: { product: { id: string; }; quantity: number; }) =>
        item.product.id === product.id
          ? { ...item, quantity: item.quantity + quantity }
          : item
      );
    } else {
      return [...items, { product, quantity }];
    }
  });
  this.saveCartToStorage();
}

removeFromCart(productId: string): void {
  this._cartItems.update(items =>
    items.filter((item: { product: { id: string; }; }) => item.product.id !== productId)
  );
  this.saveCartToStorage();
}

updateCartItemQuantity(productId: string, quantity: number): void {
  if(quantity <= 0) {
  this.removeFromCart(productId);
  return;
}

this._cartItems.update(items =>
  items.map((item: { product: { id: string; }; }) =>
    item.product.id === productId
      ? { ...item, quantity }
      : item
  )
);
this.saveCartToStorage();
  }

clearCart(): void {
  this._cartItems.set([]);
  this.saveCartToStorage();
}

// Recently viewed products
addToRecentlyViewed(product: any): void {
  const current = this._recentlyViewed();
  const filtered = current.filter((p: { id: string; }) => p.id !== product.id);
  const updated = [product, ...filtered].slice(0, 10); // Keep last 10
  this._recentlyViewed.set(updated);
}

  // Save cart to localStorage
  private saveCartToStorage(): void {
  if(typeof localStorage !== 'undefined') {
  localStorage.setItem('cart', JSON.stringify(this._cartItems()));
}
  }

  // Load cart from localStorage
  private loadCartFromStorage(): void {
  if(typeof localStorage !== 'undefined') {
  const saved = localStorage.getItem('cart');
  if (saved) {
    try {
      const cartItems = JSON.parse(saved);
      this._cartItems.set(cartItems);
    } catch (error) {
      console.error('Error loading cart from storage:', error);
    }
  }
}
  }

  // private loadMockData(): void {


  // Mock products


  //   this._categories.set(categories);
  //   this._products.set(products);
  // // }
}


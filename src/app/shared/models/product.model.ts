export interface Product {
  id: string;
  name: string;
  description: string;
  shortDescription: string;
  price: number;
  originalPrice?: number;
  category: ProductCategory;
  images: string[];
  features: string[];
  specifications: ProductSpecification[];
  inStock: boolean;
  stockQuantity: number;
  rating: number;
  reviewCount: number;
  tags: string[];
  isNew?: boolean;
  isFeatured?: boolean;
  isOnSale?: boolean;
}

export interface ProductCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
}

export interface ProductSpecification {
  name: string;
  value: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedOptions?: { [key: string]: string };
}

export interface Cart {
  items: CartItem[];
  total: number;
  subtotal: number;
  tax: number;
  shipping: number;
}

export interface ProductFilter {
  categories: string[];
  priceRange: {
    min: number;
    max: number;
  };
  inStockOnly: boolean;
  rating: number;
  tags: string[];
}

export interface ProductSort {
  field: 'name' | 'price' | 'rating' | 'newest';
  direction: 'asc' | 'desc';
}


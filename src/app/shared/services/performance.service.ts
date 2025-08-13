import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class PerformanceService {
  private _isLoading = signal(false);
  private _loadingMessage = signal('');
  
  // Public readonly signals
  isLoading = this._isLoading.asReadonly();
  loadingMessage = this._loadingMessage.asReadonly();

  // Performance metrics
  private performanceMetrics = {
    pageLoadTime: 0,
    firstContentfulPaint: 0,
    largestContentfulPaint: 0,
    cumulativeLayoutShift: 0
  };

  constructor() {
    this.initializePerformanceMonitoring();
  }

  setLoading(loading: boolean, message: string = ''): void {
    this._isLoading.set(loading);
    this._loadingMessage.set(message);
  }

  // Lazy loading utility for images
  observeImageLoading(img: HTMLImageElement): Promise<void> {
    return new Promise((resolve, reject) => {
      if (img.complete) {
        resolve();
        return;
      }

      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Image failed to load'));
    });
  }

  // Intersection Observer for lazy loading
  createIntersectionObserver(
    callback: (entries: IntersectionObserverEntry[]) => void,
    options: IntersectionObserverInit = {}
  ): IntersectionObserver {
    const defaultOptions: IntersectionObserverInit = {
      root: null,
      rootMargin: '50px',
      threshold: 0.1,
      ...options
    };

    return new IntersectionObserver(callback, defaultOptions);
  }

  // Debounce utility for performance optimization
  debounce<T extends (...args: any[]) => any>(
    func: T,
    wait: number
  ): (...args: Parameters<T>) => void {
    let timeout: any;
    
    return (...args: Parameters<T>) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(this, args), wait);
    };
  }

  // Throttle utility for scroll events
  throttle<T extends (...args: any[]) => any>(
    func: T,
    limit: number
  ): (...args: Parameters<T>) => void {
    let inThrottle: boolean;
    
    return (...args: Parameters<T>) => {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }

  // Preload critical resources
  preloadResource(href: string, as: string): void {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.href = href;
    link.as = as;
    document.head.appendChild(link);
  }

  // Monitor Core Web Vitals
  private initializePerformanceMonitoring(): void {
    if (typeof window !== 'undefined' && 'performance' in window) {
      // Monitor page load time
      window.addEventListener('load', () => {
        const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
        this.performanceMetrics.pageLoadTime = navigation.loadEventEnd - navigation.loadEventStart;
      });

      // Monitor First Contentful Paint
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.name === 'first-contentful-paint') {
            this.performanceMetrics.firstContentfulPaint = entry.startTime;
          }
        }
      });
      
      try {
        observer.observe({ entryTypes: ['paint'] });
      } catch (e) {
        // Fallback for browsers that don't support paint timing
        console.warn('Paint timing not supported');
      }
    }
  }

  // Get performance metrics
  getPerformanceMetrics() {
    return { ...this.performanceMetrics };
  }

  // Optimize images for different screen sizes
  getOptimizedImageSrc(baseSrc: string, width: number): string {
    // In a real application, this would integrate with an image CDN
    // For now, we'll return the original source
    return baseSrc;
  }

  // Check if user prefers reduced motion
  prefersReducedMotion(): boolean {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  }

  // Check connection quality
  getConnectionQuality(): 'slow' | 'fast' | 'unknown' {
    if (typeof navigator !== 'undefined' && 'connection' in navigator) {
      const connection = (navigator as any).connection;
      if (connection) {
        const effectiveType = connection.effectiveType;
        if (effectiveType === 'slow-2g' || effectiveType === '2g') {
          return 'slow';
        } else if (effectiveType === '3g' || effectiveType === '4g') {
          return 'fast';
        }
      }
    }
    return 'unknown';
  }
}


import { Directive, ElementRef, Input, OnInit, OnDestroy, inject } from '@angular/core';
import { PerformanceService } from '../services/performance.service';

@Directive({
  selector: '[appLazyLoad]',
  standalone: true
})
export class LazyLoadDirective implements OnInit, OnDestroy {
  @Input('appLazyLoad') src: string = '';
  @Input() placeholder: string = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2Y4ZjlmYSIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTQiIGZpbGw9IiM5Y2EzYWYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5Mb2FkaW5nLi4uPC90ZXh0Pjwvc3ZnPg==';

  private performanceService = inject(PerformanceService);
  private elementRef = inject(ElementRef);
  private observer?: IntersectionObserver;
  private isLoaded = false;

  ngOnInit(): void {
    this.setupLazyLoading();
  }

  ngOnDestroy(): void {
    if (this.observer) {
      this.observer.disconnect();
    }
  }

  private setupLazyLoading(): void {
    const img = this.elementRef.nativeElement as HTMLImageElement;
    
    // Set placeholder initially
    img.src = this.placeholder;
    img.classList.add('lazy-loading');

    // Create intersection observer
    this.observer = this.performanceService.createIntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting && !this.isLoaded) {
            this.loadImage();
          }
        });
      },
      {
        rootMargin: '50px'
      }
    );

    this.observer.observe(img);
  }

  private async loadImage(): Promise<void> {
    if (this.isLoaded || !this.src) return;

    const img = this.elementRef.nativeElement as HTMLImageElement;
    
    try {
      // Create a new image to preload
      const newImg = new Image();
      
      // Wait for image to load
      await this.performanceService.observeImageLoading(newImg);
      newImg.src = this.src;
      
      // Update the actual image
      img.src = this.src;
      img.classList.remove('lazy-loading');
      img.classList.add('lazy-loaded');
      
      this.isLoaded = true;
      
      // Disconnect observer as we no longer need it
      if (this.observer) {
        this.observer.disconnect();
      }
    } catch (error) {
      console.error('Failed to load image:', this.src, error);
      img.classList.remove('lazy-loading');
      img.classList.add('lazy-error');
    }
  }
}
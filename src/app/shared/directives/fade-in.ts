import { Directive, ElementRef, Input, OnInit, OnDestroy, inject } from '@angular/core';
import { PerformanceService } from '../services/performance.service';

@Directive({
  selector: '[appFadeIn]',
  standalone: true
})
export class FadeInDirective implements OnInit, OnDestroy {
  @Input() delay: number = 0;
  @Input() duration: number = 600;
  @Input() threshold: number = 0.1;

  private performanceService = inject(PerformanceService);
  private elementRef = inject(ElementRef);
  private observer?: IntersectionObserver;
  private hasAnimated = false;

  ngOnInit(): void {
    this.setupFadeInAnimation();
  }

  ngOnDestroy(): void {
    if (this.observer) {
      this.observer.disconnect();
    }
  }

  private setupFadeInAnimation(): void {
    const element = this.elementRef.nativeElement as HTMLElement;
    
    // Check if user prefers reduced motion
    if (this.performanceService.prefersReducedMotion()) {
      element.classList.add('visible');
      return;
    }

    // Add initial fade-in class
    element.classList.add('fade-in');
    
    // Set custom animation duration if provided
    if (this.duration !== 600) {
      element.style.setProperty('--fade-duration', `${this.duration}ms`);
    }

    // Create intersection observer
    this.observer = this.performanceService.createIntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting && !this.hasAnimated) {
            this.triggerAnimation();
          }
        });
      },
      {
        threshold: this.threshold,
        rootMargin: '50px'
      }
    );

    this.observer.observe(element);
  }

  private triggerAnimation(): void {
    if (this.hasAnimated) return;

    const element = this.elementRef.nativeElement as HTMLElement;
    
    if (this.delay > 0) {
      setTimeout(() => {
        element.classList.add('visible');
      }, this.delay);
    } else {
      element.classList.add('visible');
    }

    this.hasAnimated = true;
    
    // Disconnect observer after animation
    if (this.observer) {
      this.observer.disconnect();
    }
  }
}
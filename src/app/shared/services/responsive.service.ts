import { Injectable, signal, computed } from '@angular/core';

export interface Breakpoints {
  xs: number;
  sm: number;
  md: number;
  lg: number;
  xl: number;
  xxl: number;
}

export type BreakpointName = keyof Breakpoints;

@Injectable({
  providedIn: 'root'
})
export class ResponsiveService {
  private readonly breakpoints: Breakpoints = {
    xs: 0,
    sm: 576,
    md: 768,
    lg: 992,
    xl: 1200,
    xxl: 1400
  };

  private _windowWidth = signal(typeof window !== 'undefined' ? window.innerWidth : 1200);
  private _windowHeight = signal(typeof window !== 'undefined' ? window.innerHeight : 800);

  // Public readonly signals
  windowWidth = this._windowWidth.asReadonly();
  windowHeight = this._windowHeight.asReadonly();

  // Computed breakpoint signals
  isXs = computed(() => this._windowWidth() < this.breakpoints.sm);
  isSm = computed(() => this._windowWidth() >= this.breakpoints.sm && this._windowWidth() < this.breakpoints.md);
  isMd = computed(() => this._windowWidth() >= this.breakpoints.md && this._windowWidth() < this.breakpoints.lg);
  isLg = computed(() => this._windowWidth() >= this.breakpoints.lg && this._windowWidth() < this.breakpoints.xl);
  isXl = computed(() => this._windowWidth() >= this.breakpoints.xl && this._windowWidth() < this.breakpoints.xxl);
  isXxl = computed(() => this._windowWidth() >= this.breakpoints.xxl);

  // Convenience computed signals
  isMobile = computed(() => this._windowWidth() < this.breakpoints.md);
  isTablet = computed(() => this._windowWidth() >= this.breakpoints.md && this._windowWidth() < this.breakpoints.lg);
  isDesktop = computed(() => this._windowWidth() >= this.breakpoints.lg);

  // Current breakpoint name
  currentBreakpoint = computed((): BreakpointName => {
    const width = this._windowWidth();
    if (width >= this.breakpoints.xxl) return 'xxl';
    if (width >= this.breakpoints.xl) return 'xl';
    if (width >= this.breakpoints.lg) return 'lg';
    if (width >= this.breakpoints.md) return 'md';
    if (width >= this.breakpoints.sm) return 'sm';
    return 'xs';
  });

  // Orientation
  isPortrait = computed(() => this._windowHeight() > this._windowWidth());
  isLandscape = computed(() => this._windowWidth() > this._windowHeight());

  constructor() {
    this.initializeResizeListener();
  }

  private initializeResizeListener(): void {
    if (typeof window !== 'undefined') {
      const updateDimensions = () => {
        this._windowWidth.set(window.innerWidth);
        this._windowHeight.set(window.innerHeight);
      };

      // Throttled resize handler for performance
      const throttledResize = this.throttle(updateDimensions, 100);
      window.addEventListener('resize', throttledResize);

      // Initial update
      updateDimensions();
    }
  }

  // Check if current width matches a specific breakpoint
  isBreakpoint(breakpoint: BreakpointName): boolean {
    return this.currentBreakpoint() === breakpoint;
  }

  // Check if current width is at least the specified breakpoint
  isBreakpointUp(breakpoint: BreakpointName): boolean {
    return this._windowWidth() >= this.breakpoints[breakpoint];
  }

  // Check if current width is below the specified breakpoint
  isBreakpointDown(breakpoint: BreakpointName): boolean {
    return this._windowWidth() < this.breakpoints[breakpoint];
  }

  // Get columns for responsive grid
  getGridColumns(): number {
    if (this.isXs()) return 1;
    if (this.isSm()) return 2;
    if (this.isMd()) return 3;
    if (this.isLg()) return 4;
    return 6;
  }

  // Get container max width based on breakpoint
  getContainerMaxWidth(): string {
    if (this.isXs()) return '100%';
    if (this.isSm()) return '540px';
    if (this.isMd()) return '720px';
    if (this.isLg()) return '960px';
    if (this.isXl()) return '1140px';
    return '1320px';
  }

  // Get responsive font size
  getResponsiveFontSize(baseSize: number): string {
    const multiplier = this.isMobile() ? 0.9 : this.isTablet() ? 0.95 : 1;
    return `${baseSize * multiplier}rem`;
  }

  // Get responsive spacing
  getResponsiveSpacing(baseSpacing: number): string {
    const multiplier = this.isMobile() ? 0.75 : this.isTablet() ? 0.875 : 1;
    return `${baseSpacing * multiplier}rem`;
  }

  // Check if touch device
  isTouchDevice(): boolean {
    if (typeof window !== 'undefined') {
      return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    }
    return false;
  }

  // Get safe area insets for mobile devices
  getSafeAreaInsets(): { top: string; right: string; bottom: string; left: string } {
    if (typeof window !== 'undefined' && CSS.supports('padding-top: env(safe-area-inset-top)')) {
      return {
        top: 'env(safe-area-inset-top)',
        right: 'env(safe-area-inset-right)',
        bottom: 'env(safe-area-inset-bottom)',
        left: 'env(safe-area-inset-left)'
      };
    }
    return { top: '0', right: '0', bottom: '0', left: '0' };
  }

  // Throttle utility
  private throttle<T extends (...args: any[]) => any>(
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

  // Media query helper
  matchMedia(query: string): boolean {
    if (typeof window !== 'undefined') {
      return window.matchMedia(query).matches;
    }
    return false;
  }

  // Get responsive image sizes attribute
  getImageSizes(): string {
    return [
      '(max-width: 576px) 100vw',
      '(max-width: 768px) 50vw',
      '(max-width: 992px) 33vw',
      '25vw'
    ].join(', ');
  }
}


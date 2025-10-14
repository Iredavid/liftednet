import { Component, ElementRef, OnInit, OnDestroy, ViewChild, signal,  HostListener, inject, Output, EventEmitter } from '@angular/core';
import  Swiper  from 'swiper';
import { Navigation, Pagination, Autoplay, EffectFade } from 'swiper/modules';
import { DataService } from '../../../core/services/data';
import { RouterModule } from '@angular/router';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/effect-fade';
@Component({
  selector: 'app-hero-slider',
  imports: [ RouterModule],
  templateUrl: './hero-slider.html',
  styleUrl: './hero-slider.scss',
})
export class HeroSlider implements OnInit, OnDestroy {
dataService = inject(DataService)
isLoading: boolean = false;
currentSlide = signal(0);
isPlaying = signal(true);
swiper!: Swiper;
currentSlideIndex = 0;
@ViewChild('swiperContainer',{ static: false })swiperContainer!: ElementRef;
@Output() dataLoaded = new EventEmitter<void>();

  async ngOnInit() {
    await this.loadSliderData();
  }

  
  ngOnDestroy() {
    if (this.swiper) {
      this.swiper.destroy();
    }
  }
 async loadSliderData() {
    try {
      await this.dataService.getData('sliders', this.dataService.slider);
      setTimeout(() => {
        this.initSwiper();
      }, 3000);
      this.dataLoaded.emit();
    } catch (error) {
      console.error('Error loading slider data:', error);
      this.dataLoaded.emit();
    }
  }


 initSwiper() {
    this.swiper = new Swiper(this.swiperContainer.nativeElement, {
      modules: [Navigation, Pagination, Autoplay, EffectFade],
      slidesPerView: 1,
      effect: 'fade',
      fadeEffect: {
        crossFade: true
      },
      loop: true,
      autoplay: {
        delay: 2000,
        disableOnInteraction: false,
        pauseOnMouseEnter: true
      },
      speed: 1000,
      navigation: {
        nextEl: '.swiper-button-next',
        prevEl: '.swiper-button-prev',
      },
      // pagination: {
      //   el: '.swiper-pagination',
      //   clickable: true,
      //   type: 'bullets',
      //   dynamicMainBullets: 3,
      //   renderBullet: function (index, className) {
      //     return '<span class="' + className + '">'  + '</span>';
      //   },
      // },
      on: {
        init: () => {
          this.updateCurrentSlideIndex();
        },
        slideChange: () => {
          this.updateCurrentSlideIndex();
        },
      },
    });
  }
  updateCurrentSlideIndex(): void {
    if (this.swiper) {
      this.currentSlideIndex = this.swiper.realIndex;
    }
  }
    // Keyboard shortcuts
    @HostListener('window:keydown', ['$event'])
    handleKeyboardEvent(event: KeyboardEvent) {
      if (!this.swiper) return;
  
      switch (event.key) {
        case 'ArrowRight':
          this.nextSlide();
          break;
        case 'ArrowLeft':
          this.prevSlide();
          break;
        case ' ':
          this.toggleAutoplay();
          break;
      }
    }

    nextSlide(): void {
      if (this.swiper) {
        this.swiper.slideNext();
      }
    }
  
    prevSlide(): void {
      if (this.swiper) {
        this.swiper.slidePrev();
      }
    }

  toggleAutoplay() {
    if (this.swiper) {
      if (this.isPlaying()) {
        this.swiper.autoplay.stop();
      } else {
        this.swiper.autoplay.start();
      }
    }
  }

  goToSlide(index: number) {
    if (this.swiper) {
      this.swiper.slideToLoop(index);
    }
  }
}

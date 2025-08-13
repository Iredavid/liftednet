import { Component, signal, OnInit, OnDestroy, inject, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataService } from '../../../core/services/data';

@Component({
  selector: 'app-testimonials',
  imports: [CommonModule],
  templateUrl: './testimonials.html',
  styleUrl: './testimonials.scss'
})
export class Testimonials implements OnInit, OnDestroy {
  currentTestimonial = signal(0);
  private autoplayInterval?: number;
  dataService = inject(DataService)
  isLoading: boolean = false;
  data : any[] = [];
  testData: any={};
  @Output() dataLoaded = new EventEmitter<void>();

 
  async ngOnInit() {
    try {
      this.isLoading = true
       this.data = await this.dataService.getTestimonials();
       this.organizeData();
       this.startAutoplay();
       this.dataLoaded.emit();

     } catch (error) {
      this.dataLoaded.emit();
       console.error('Error loading about data:', error);
     }
  }
  organizeData() {
    this.data.forEach((section: { id: any; }) => {
      switch (section.id) {
        case 'sectionHeader':
          this.testData.header = section;
          break;
        case 'statsSection':
          this.testData.statSec = section;
          break;
        case 'testimonialCarousel':
          this.testData.testCarou = section;
          console.log(this.testData.testCarou.testimonialTrack);
          break;


      }
    });
    this.isLoading = false
  }
  ngOnDestroy() {
    this.stopAutoplay();
  }

  nextTestimonial() {
    const current = this.currentTestimonial();
    if (current < this.testData?.testCarou?.testimonialTrack.length - 1) {
      this.currentTestimonial.set(current + 1);
    } else {
      this.currentTestimonial.set(0);
    }
  }

  previousTestimonial() {
    const current = this.currentTestimonial();
    if (current > 0) {
      this.currentTestimonial.set(current - 1);
    } else {
      this.currentTestimonial.set(this.testData?.testCarou?.testimonialTracklength - 1);
    }
  }

  goToTestimonial(inex: number) {
    this.currentTestimonial.set(inex);
    console.log(inex);
    
  }

  private startAutoplay() {
    this.autoplayInterval = window.setInterval(() => {
      this.nextTestimonial();
    }, 6000);
  }

  private stopAutoplay() {
    if (this.autoplayInterval) {
      clearInterval(this.autoplayInterval);
    }
  }
}

import { Component, inject, OnInit } from '@angular/core';
import { HeroSlider } from '../../../shared/components/hero-slider/hero-slider';
import { ServicesGrid } from '../../../shared/components/services-grid/services-grid';
import { Testimonials } from '../../../shared/components/testimonials/testimonials';
import { Newsletter } from '../../../shared/components/newsletter/newsletter';
import { DataService } from '../../../core/services/data';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-home',
  imports: [HeroSlider, RouterModule, ServicesGrid, Testimonials, Newsletter],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class Home implements OnInit {
  isLoading = false;
  dataService = inject(DataService)
  loadedComponents = 0;
  totalComponents = 3;
  ngOnInit() {
    this.isLoading = true;
    
  }
  onChildDataLoaded() {
    this.loadedComponents++;
    if (this.loadedComponents === this.totalComponents) {
      this.isLoading = false;
    }
  }


}

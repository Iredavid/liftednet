import { Component, inject, OnInit } from '@angular/core';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DataService } from '../../core/services/data';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-about',
  imports: [CommonModule, RouterModule,NgOptimizedImage],
  templateUrl: './about.html',
  styleUrl: './about.scss'
})
export class About implements OnInit {
  dataService = inject(DataService);
  data: any[] = [];
  aboutData: any = {}; 
  sanitizer = inject(DomSanitizer);
  isLoading = false
  constructor() { }

  async ngOnInit() {
    try {
     this.isLoading = true
      this.data = await this.dataService.getAbout();
      this.organizeData();
    } catch (error) {
      console.error('Error loading about data:', error);
    }
  }

   organizeData() {
    this.data.forEach((section: { id: any; }) => {
      switch(section.id) {
        case 'heroSection':
          this.aboutData.hero = section;
          break;
        case 'missionSection':
          this.aboutData.mission = section;
          break;
        case 'teamSection':
          this.aboutData.team = section;
          break;
        case 'valuesSection':
          this.aboutData.values = section;
          break;
        case 'ctaSection':
          this.aboutData.cta = section;
          break;
      }
    });
    this.isLoading = false
  }

  getSanitizedSvg(htm: string): SafeHtml {
    // Clean up the SVG string if needed (remove extra whitespace/newlines)
    const cleanedIcon = htm.replace(/\s+/g, ' ').trim();
    return this.sanitizer.bypassSecurityTrustHtml(cleanedIcon);
  }
}

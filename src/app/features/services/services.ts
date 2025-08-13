import { Component, inject, OnInit } from '@angular/core';
import { DataService } from '../../core/services/data';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
@Component({
  selector: 'app-services',
  imports: [RouterModule],
  templateUrl: './services.html',
  styleUrl: './services.scss'
})
export class Services implements OnInit{
  dataService= inject(DataService)
  data:any[]=[];
  serviceData: any={};
  isLoading: boolean = false;
  sanitizer = inject(DomSanitizer);

  async ngOnInit(){
    this.isLoading = true;
   this.data = await this.dataService.getServices();
    this.organizeData()    
  }

  organizeData() {
    this.data.forEach((section: { id: any; }) => {
      switch(section.id) {
        case 'servicesHero':
          this.serviceData.servicesHero = section;
          break;
        case 'servicesGridSection':
          this.serviceData.servicesGridSection = section;
          break;
        case 'ctaSection':
          this.serviceData.cta = section;
          break;
      }
    });
    this.isLoading = false
  }
  getSanitizedSvg(htm: string): SafeHtml {
    // Clean up the SVG string if needed (remove extra whitespace/newlines)
    const cleanedIcon = htm?.replace(/\s+/g, ' ').trim();
    return this.sanitizer.bypassSecurityTrustHtml(cleanedIcon);
  }

}

import { Component, EventEmitter, inject, Output, signal } from '@angular/core';
import { DataService } from '../../../core/services/data';
import { DomSanitizer,SafeHtml } from '@angular/platform-browser';
import { RouterModule } from '@angular/router'; // Add this import

@Component({
  selector: 'app-services-grid',
  imports: [RouterModule],
  templateUrl: './services-grid.html',
  styleUrl: './services-grid.scss'
})
export class ServicesGrid {
  sanitizer = inject(DomSanitizer);
  selectedService = signal<number | null>(null);
 dataService = inject(DataService);
  data:  any[]=[];
  servData: any={};
  isLoading: boolean = false;
  @Output() dataLoaded = new EventEmitter<void>();
  async ngOnInit() {
    this.isLoading = true;
    await this.dataService.getHomeServiceGrid();
    this.data = await this.dataService.getData('newServiceGrid', this.dataService.newServiceGrid)
    this.organizeData();
    this.dataLoaded.emit();
  }
  organizeData() {
    this.data.forEach((section: { id: any; }) => {
      switch (section.id) {
        case 'sectionHeader':
          this.servData.header = section;
          break;
        case 'serviceCta':
          this.servData.cta = section;
          break;
      }
    });
    this.isLoading = false
  }

  selectService(index: number) {
    this.selectedService.set(index);
    // Add analytics or navigation logic here
  }

}

import { Component, inject, OnInit,Output,EventEmitter} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule} from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { DataService } from '../../../core/services/data';

@Component({
  selector: 'app-newsletter',
  imports: [CommonModule, ReactiveFormsModule,RouterModule],
  templateUrl: './newsletter.html',
  styleUrl: './newsletter.scss'
})
export class Newsletter implements OnInit{
  dataService = inject(DataService)
  productSevice= inject(ProductService)
  data : any[] = [];
  vendorData:any={}
  @Output() dataLoaded = new EventEmitter<void>();

 async ngOnInit(){ 
    this.data = await this.dataService.getData('vendors',this.dataService.vendors);
    this.organizeData();
    this.dataLoaded.emit();
   }
  marqueeDuration = 10;


organizeData() {
  this.data.forEach((section: { id: any; }) => {
    switch (section.id) {
      case 'header':
        this.vendorData.header = section;
        
        break;
      case 'vendorShowcase':
        this.vendorData.showcase = section;

        break;
    }
  });
}
}

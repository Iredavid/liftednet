import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ProductService } from '../../services/product.service';

@Component({
  selector: 'app-newsletter',
  imports: [CommonModule, ReactiveFormsModule,RouterModule],
  templateUrl: './newsletter.html',
  styleUrl: './newsletter.scss'
})
export class Newsletter implements OnInit{

  productSevice= inject(ProductService)
  ngOnInit(): void {  }
  marqueeDuration = 10;

vendors : any =[
{
  logo:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQh_VqCRb8LXWFd9B-g80pz9O4k_YUGShVFfA&s',
  hoverLogo:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSa1R-xrcn59_6GfHmJYeOWzZMMl-nGB2OOWQ&s'
},
{
  logo:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTvJTJAzEvnN20x_s_cpXza84iHWgOsSG5d7g&s',
  hoverLogo:'https://eu-images.contentstack.com/v3/assets/blt6d90778a997de1cd/blt4637c2d1f49b2a24/654e3a154a99bf040afdf1fa/cisco_Anucha_Cheechang_shutterstock.jpg'
},
{
  logo:'https://www.hp.com/content/dam/sites/worldwide/dems/hp_og_image.jpg',
  hoverLogo:'https://assets.khoros.com/v3/blog/HP-online-community.jpg'
},{
  logo:'https://dolphintec.co.uk/wp-content/uploads/2021/05/PaperCut-MF-logo-450x170px.png',
  hoverLogo:'https://fleetmps.com/wp-content/uploads/2020/03/papercut.png'
},
{
  logo:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcReSA0ZTKpbaZ3hX_s3VeUmmJfAceUJNBAUoQ&s',
  hoverLogo:'https://i.pinimg.com/1200x/22/bc/8e/22bc8ebef610eb881071e1a7007a7a80.jpg'
},
{
  logo:'https://i.pinimg.com/736x/15/d3/a4/15d3a41903f170728fe718b4d2ba6d8a.jpg',
  hoverLogo:'https://i0.wp.com/techielobang.com/blog/wp-content/uploads/2015/10/lenovo_02.jpg?resize=600%2C450'
},
{
  logo:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTqTfLahKSqbzD4LlLdwW1mdYwh7QZv0pX4JQ&s',
  hoverLogo:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSNFQjBiAXstr7XIC72NZI8Px4uuuACC3pc5w&s'
},
]
}

import { Component } from '@angular/core';
import { Footer } from '../shared/components/footer/footer';
import { Header } from '../shared/components/header/header';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-user',
  imports: [Footer,Header, RouterOutlet],
  templateUrl: './user.html',
  styleUrl: './user.scss'
})
export class User {

}

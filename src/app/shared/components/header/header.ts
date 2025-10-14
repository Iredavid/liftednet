import { Component, HostListener } from '@angular/core';
import { ResponsiveService } from '../../services/responsive.service';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-header',
  templateUrl: './header.html',
  imports: [CommonModule,RouterModule],
  standalone: true,
  styleUrls: ['./header.scss']
})
export class Header {
  navItems = [
    { link: '/', label: 'Home', exact: true },
    { link: '/shop', label: 'Shop', exact: false },
    { link: '/services', label: 'Services', exact: false },
    { link: '/about', label: 'About', exact: false },
    { link: '/contact', label: 'Contact', exact: false }
  ];

  menuOpen = false;

  constructor(public responsiveService: ResponsiveService) {}

  isScrolled(): boolean {
    console.log(window.scrollY > 10);
    
    return window.scrollY > 10;
  }

  isMenuOpen(): boolean {
    return this.menuOpen;
  }

  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
  }

  closeMenu(): void {
    this.menuOpen = false;
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: Event): void {
    if (!this.responsiveService.isMobile() && this.menuOpen) {
      this.closeMenu();
    }
  }

  @HostListener('window:scroll')
  onScroll() {
    // Close menu if user scrolls while it's open on mobile
    if (this.responsiveService.isMobile() && this.menuOpen) {
      this.closeMenu();
    }
  }
}
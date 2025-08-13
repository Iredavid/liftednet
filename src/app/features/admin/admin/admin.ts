import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { ProductService } from '../../../shared/services/product.service';
import { RouterModule, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-admin',
  imports: [CommonModule, RouterModule,RouterOutlet],
  templateUrl: './admin.html',
  styleUrl: './admin.scss'
})
export class Admin {
  authService = inject(AuthService);
  productService = inject(ProductService);
  isActive: string = 'dashboard';
  sidebarCollapsed = signal(false);
  activeSection = signal('dashboard');

  private sectionTitles: { [key: string]: string } = {
    dashboard: 'Dashboard',
    products: 'Product Management',
    orders: 'Order Management',
    customers: 'Customer Management',
    content: 'Content Management',
    analytics: 'Analytics & Reports'
  };

  toggleSidebar(): void {
    this.sidebarCollapsed.update(collapsed => !collapsed);
  }

  setActiveSection(section: string): void {
    this.isActive=section;
    this.activeSection.set(section);
  }

  getPageTitle(): string {
    return this.sectionTitles[this.activeSection()] || 'Admin Dashboard';
  }

  async logout(): Promise<void> {
    await this.authService.logout();
  }
}


// admin.routes.ts (if you want to use separate admin routes)
import { Routes } from '@angular/router';

export const adminRoutes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { 
    path: 'dashboard', 
    loadComponent: () => import('./dashboard/dashboard').then(m => m.Dashboard) 
  },
  { 
    path: 'products', 
    loadComponent: () => import('./product-management/product-management').then(m => m.ProductManagement) 
  },
  { 
    path: 'orders', 
    loadComponent: () => import('./order-management/order-management').then(m => m.OrderManagement) 
  },
  { 
    path: 'content', 
    loadComponent: () => import('./content-management/content-management').then(m => m.ContentManagement) 
  }
];
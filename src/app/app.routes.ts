// app.routes.ts
import { Routes } from "@angular/router";
import { User } from "./user/user";

export const routes: Routes = [
  {
    path: '',
    component: User, // This has header and footer
    children: [
      { path: '', redirectTo: 'home', pathMatch: 'full' },
      {
        path: 'home',
        loadComponent: () => import('./features/home/home/home').then(m => m.Home)
      },
      {
        path: 'about',
        loadComponent: () => import('./features/about/about').then(m => m.About)
      },
      {
        path: 'services',
        loadComponent: () => import('./features/services/services').then(m => m.Services)
      },
      {
        path: 'contact',
        loadComponent: () => import('./features/contact/contact').then(m => m.Contact)
      },
      {
        path: 'shop',
        loadChildren: () => import('./features/shop/shop.routes').then(m => m.shopRoutes)
      },
      {
        path: 'auth',
        loadChildren: () => import('./features/auth/auth.routes').then(m => m.authRoutes)
      }
      // Remove wildcard route from here
    ]
  },
  {
    path: 'admin',
    loadComponent: () => import('./features/admin/admin/admin').then(m => m.Admin),
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { 
        path: 'dashboard', 
        loadComponent: () => import('./features/admin/dashboard/dashboard').then(m => m.Dashboard) 
      },
      { 
        path: 'products', 
        loadComponent: () => import('./features/admin/product-management/product-management').then(m => m.ProductManagement) 
      },
      { 
        path: 'orders', 
        loadComponent: () => import('./features/admin/order-management/order-management').then(m => m.OrderManagement) 
      },
      { 
        path: 'content', 
        loadComponent: () => import('./features/admin/content-management/content-management').then(m => m.ContentManagement) 
      }
    ]
  },
  { path: '**', redirectTo: '' } // Keep only one wildcard route at the end
];
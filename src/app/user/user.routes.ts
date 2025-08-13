// user.routes.ts (fixed structure)
import { Routes } from '@angular/router';

export const userRoutes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  {
    path: 'home',
    loadComponent: () => import('../features/home/home/home').then(m => m.Home)
  },
  {
    path: 'about',
    loadComponent: () => import('../features/about/about').then(m => m.About)
  },
  {
    path: 'services',
    loadComponent: () => import('../features/services/services').then(m => m.Services)
  },
  {
    path: 'contact',
    loadComponent: () => import('../features/contact/contact').then(m => m.Contact)
  },
  {
    path: 'shop',
    loadChildren: () => import('../features/shop/shop.routes').then(m => m.shopRoutes)
  },
  {
    path: 'auth',
    loadChildren: () => import('../features/auth/auth.routes').then(m => m.authRoutes)
  }
];
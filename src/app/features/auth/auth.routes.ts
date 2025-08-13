import { Routes } from '@angular/router';

export const authRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./auth/auth').then(m => m.Auth)
  },
  {
    path: 'login',
    loadComponent: () => import('./auth/auth').then(m => m.Auth)
  },
  {
    path: 'register',
    loadComponent: () => import('./auth/auth').then(m => m.Auth)
  }
];


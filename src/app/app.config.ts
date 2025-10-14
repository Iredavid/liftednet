import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withInMemoryScrolling, withRouterConfig } from '@angular/router';
import { provideFirestore, getFirestore } from '@angular/fire/firestore';
import { provideStorage, getStorage } from '@angular/fire/storage';
import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { routes } from './app.routes'; // Assuming routes are used here

const firebaseConfig = {
  apiKey: "AIzaSyD5Hnt3xO8kBPttUxvosWVGfUZaK4Qn0wE",
  authDomain: "liftednet.firebaseapp.com",
  databaseURL: "https://liftednet.firebaseio.com",
  projectId: "liftednet",
  storageBucket: "liftednet.appspot.com",
  messagingSenderId: "1034891548415",
  appId: "1:1034891548415:web:fd67783fe2b4e349cb5eca"
};

const app = initializeApp(firebaseConfig);

export const appConfig: ApplicationConfig = { 
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes,
      withRouterConfig({
        onSameUrlNavigation: 'reload',
      }),
      withInMemoryScrolling({
        scrollPositionRestoration: 'top'
      })
    ),
    provideFirebaseApp(() => app),
    provideFirestore(() => getFirestore()),
    provideStorage(() => getStorage())
  ]
};
import { inject, Injectable } from '@angular/core';
import {
  collection,
  doc,
  Firestore,
  getDoc,
  getDocs,
  setDoc,
} from '@angular/fire/firestore';

@Injectable({
  providedIn: 'root'
})
export class DataService {

  constructor(){}
  slider: any = [];
  testimonials: any = [];
  services: any = [];
  abouts: any = [];
  serviceGrid: any = [];
  newServiceGrid: any = [];
  newContactGrid: any = [];
  db = inject(Firestore);

  async getHero() {
    try {
      const sliderRef = collection(this.db, 'sliders');
      const querySnapshot = await getDocs(sliderRef);
      this.slider = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      return this.slider;
    } catch (error) {
      console.error('Error getting hero data:', error);
      throw error;
    }
  }

  async writeToMailCollection(to: string, message: any) {
    try {
      const collectionRef = doc(collection(this.db, 'mail'));
      await setDoc(collectionRef, { to, message });
    } catch (error) {
      console.error('Error writing to mail collection:', error);
      throw error;
    }
  }

  async getTestimonials() {
    try {
      // Clear existing data to avoid duplicates
      this.testimonials = [];
      
      const dataRef = collection(this.db, 'newTestimonials');
      const querySnapshot = await getDocs(dataRef);
      
      this.testimonials = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      return this.testimonials;
    } catch (error) {
      console.error('Error getting testimonials:', error);
      throw error;
    }
  }

  async getServices() {
    try {
      // Clear existing data to avoid duplicates
      this.services = [];
      
      const dataRef = collection(this.db, 'newServices');
      const querySnapshot = await getDocs(dataRef);
      
      this.services = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      console.log(this.services);
      return this.services;
    } catch (error) {
      console.error('Error getting services:', error);
      throw error;
    }
  }

  async getAbout() {
    try {
      // Clear existing data to avoid duplicates
      this.abouts = [];
      
      const dataRef = collection(this.db, 'newAboutUs');
      const querySnapshot = await getDocs(dataRef);
      
      this.abouts = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      return this.abouts;
    } catch (error) {
      console.error('Error getting about data:', error);
      throw error;
    }
  }

  async getHomeServiceGrid() {
    try {
      const dataRef = doc(this.db, 'newServices', 'servicesGridSection');
      const querySnapshot = await getDoc(dataRef);
      
      if (querySnapshot.exists()) {
        const serv = querySnapshot.data();
        const set = serv?.['servicesGrid'];
        this.serviceGrid = set ? set.slice(0, 3) : [];
      } else {
        console.log('No servicesGridSection document found');
        this.serviceGrid = [];
      }
      
      return this.serviceGrid;
    } catch (error) {
      console.error('Error getting home service grid:', error);
      throw error;
    }
  }

  async getHomeService() {
    try {
      // Clear existing data to avoid duplicates
      this.newServiceGrid = [];
      
      const dataRef = collection(this.db, 'newServiceGrid');
      const querySnapshot = await getDocs(dataRef);
      
      this.newServiceGrid = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      console.log(this.newServiceGrid);
      return this.newServiceGrid;
    } catch (error) {
      console.error('Error getting home service:', error);
      throw error;
    }
  }

  async getNewContacts() {
    try {
      // Clear existing data to avoid duplicates
      this.newContactGrid = [];
      
      const dataRef = collection(this.db, 'newContact');
      const querySnapshot = await getDocs(dataRef);
      
      this.newContactGrid = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      console.log(this.newContactGrid);
      return this.newContactGrid;
    } catch (error) {
      console.error('Error getting new contacts:', error);
      throw error;
    }
  }
}
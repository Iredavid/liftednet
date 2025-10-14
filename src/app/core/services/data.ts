import { inject, Injectable } from '@angular/core';
import {
  collection,
  doc,
  Firestore,
  getDoc,
  getDocs,
  setDoc,
} from '@angular/fire/firestore';
import { DomSanitizer,SafeHtml } from '@angular/platform-browser';







@Injectable({
  providedIn: 'root'
})


export class DataService {
  sanitizer = inject(DomSanitizer);

  constructor(){}
  slider: any = [];
  testimonials: any = [];
  services: any = [];
  abouts: any = [];
  serviceGrid: any = [];
  newServiceGrid: any = [];
  newContactGrid: any = [];
  vendors: any =[]
  db = inject(Firestore);


async getData(col:string, loArr:any) {
  try {
    const sliderRef = collection(this.db, col);
    const querySnapshot = await getDocs(sliderRef);
     loArr.length = 0;
     querySnapshot.docs.map(doc => 
      loArr.push({
      id: doc.id,
      ...doc.data()
    }));
    return loArr;
  } catch (error) {
    console.error('Error getting hero data:', error);
    throw error;
  }
}


  async writeToMailCollection(to: string, message: any) {
    try {
      const collectionRef = doc(collection(this.db, 'productRequestMail'));
      await setDoc(collectionRef, { to, message });
    } catch (error) {
      console.error('Error writing to mail collection:', error);
      throw error;
    }
  }

  async contactEmail(to: string, message: any) {
    try {
      const collectionRef = doc(collection(this.db, 'contactMail'));
      await setDoc(collectionRef, { to, message });
      console.log('Email sent successfully');
    } catch (error) {
      console.error('Error writing to mail collection:', error);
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

  getSanitizedSvg(html: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(html);
  }
  
}
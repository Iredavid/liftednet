import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DataService } from '../../core/services/data';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-contact',
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  templateUrl: './contact.html',
  styleUrl: './contact.scss'
})
export class Contact implements OnInit {
  dataService= inject(DataService)
  contactForm: FormGroup;
  private _isSubmitting = signal(false);
  private _submitStatus = signal<'success' | 'error' | null>(null);
  sanitizer = inject(DomSanitizer);
  isLoading: boolean = false;
  data: any[] = [];
  contactData: any = {};
  constructor(private fb: FormBuilder) {
    this.contactForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      phone: [''],
      company: [''],
      service: [''],
      message: ['', [Validators.required, Validators.minLength(10)]],
      newsletter: [false]
    });
  }
  async ngOnInit(){
    try {
      this.isLoading = true
       this.data = await this.dataService.getNewContacts();
       this.organizeData();
     } catch (error) {
       console.error('Error loading about data:', error);
     }
     console.log(this.data);
     
  }

  organizeData() {
    this.data.forEach((section: { id: any; }) => {
      switch(section.id) {
        case 'contctInfo':
          this.contactData.contctInfo = section;
          break;
        case 'faqSection':
          this.contactData.faqSection = section;
          break;
        case 'quickLinks':
          this.contactData.quickLinks = section;
          break;
          case 'heroSection':
            this.contactData.heroSection = section;
            break;
      }
    });
    this.isLoading = false
  }


  isSubmitting = this._isSubmitting.asReadonly();
  submitStatus = this._submitStatus.asReadonly();

  async onSubmit() {
    if (this.contactForm.valid) {
      this._isSubmitting.set(true);
      this._submitStatus.set(null);

      try {
        // Simulate API call
        await this.simulateFormSubmission();
        
        this._submitStatus.set('success');
        this.contactForm.reset();
        
        // Reset success message after 5 seconds
        setTimeout(() => {
          this._submitStatus.set(null);
        }, 5000);
        
      } catch (error) {
        this._submitStatus.set('error');
        
        // Reset error message after 5 seconds
        setTimeout(() => {
          this._submitStatus.set(null);
        }, 5000);
      } finally {
        this._isSubmitting.set(false);
      }
    } else {
      // Mark all fields as touched to show validation errors
      Object.keys(this.contactForm.controls).forEach(key => {
        this.contactForm.get(key)?.markAsTouched();
      });
    }
  }

  private simulateFormSubmission(): Promise<void> {
    return new Promise((resolve, reject) => {
      // Simulate network delay
      setTimeout(() => {
        // Simulate 90% success rate
        if (Math.random() > 0.1) {
          console.log('Form submitted successfully:', this.contactForm.value);
          resolve();
        } else {
          reject(new Error('Simulated network error'));
        }
      }, 2000);
    });
  }

  // Helper methods for template
  getFieldError(fieldName: string): string | null {
    const field = this.contactForm.get(fieldName);
    if (field?.errors && field.touched) {
      if (field.errors['required']) return `${this.getFieldLabel(fieldName)} is required`;
      if (field.errors['email']) return 'Please enter a valid email address';
      if (field.errors['minlength']) return `${this.getFieldLabel(fieldName)} is too short`;
    }
    return null;
  }

  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      firstName: 'First name',
      lastName: 'Last name',
      email: 'Email',
      message: 'Message'
    };
    return labels[fieldName] || fieldName;
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.contactForm.get(fieldName);
    return !!(field?.invalid && field.touched);
  }
  getSanitizedSvg(htm: string): SafeHtml {
    // Clean up the SVG string if needed (remove extra whitespace/newlines)
    const cleanedIcon = htm?.replace(/\s+/g, ' ').trim();
    return this.sanitizer.bypassSecurityTrustHtml(cleanedIcon);
  }
}


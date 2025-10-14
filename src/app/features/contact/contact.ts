import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DataService } from '../../core/services/data';
import { StripHtmlPipe } from '../../strip-html-pipe';


@Component({
  selector: 'app-contact',
  imports: [CommonModule, RouterModule, ReactiveFormsModule,StripHtmlPipe],
  templateUrl: './contact.html',
  styleUrl: './contact.scss'
})
export class Contact implements OnInit {
  dataService= inject(DataService)
  contactForm: FormGroup;
  private _isSubmitting = signal(false);
  private _submitStatus = signal<'success' | 'error' | null>(null);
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
       this.data = await this.dataService.getData('newContact',this.dataService.newContactGrid);
       this.organizeData();
     } catch (error) {
       console.error('Error loading about data:', error);
     }
     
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
      const formData = this.contactForm.value;
      // Prepare the email content
      const emailContent = {
        html: `
          <html>
            <head>
              <style>
                body {
                  font-family: Arial, sans-serif;
                  line-height: 1.6;
                  color: #333;
                  max-width: 600px;
                  margin: 0 auto;
                  padding: 20px;
                }
                h1 {
                  color: #2c3e50;
                  border-bottom: 2px solid #eee;
                  padding-bottom: 10px;
                }
                p {
                  margin: 10px 0;
                }
                strong {
                  color: #2c3e50;
                  display: inline-block;
                  min-width: 150px;
                }
                .message {
                  white-space: pre-wrap;
                  background: #f9f9f9;
                  padding: 10px;
                  border-left: 3px solid #3498db;
                }
              </style>
            </head>
            <body>
              <h1>📬 New Contact Form Submission</h1>
              <p><strong>Name:</strong> ${formData.firstName} ${formData.lastName}</p>
              <p><strong>Email:</strong> <a href="mailto:${formData.email}">${formData.email}</a></p>
              ${formData.company ? `<p><strong>Company:</strong> ${formData.company}</p>` : ''}
              ${formData.phone ? `<p><strong>Phone:</strong> <a href="tel:${formData.phone.replace(/[^0-9+]/g, '')}">${formData.phone}</a></p>` : ''}
              ${formData.service ? `<p><strong>Service Needed:</strong> ${formData.service}</p>` : ''}
              <p><strong>Message:</strong></p>
              <div class="message">${formData.message.replace(/\n/g, '<br>')}</div>
            </body>
          </html>
        `,
        text: `
          CONTACT FORM SUBMISSION
          =======================
          Name: ${formData.firstName} ${formData.lastName}
          Email: ${formData.email}
          ${formData.company ? `Company: ${formData.company}\n` : ''}
          ${formData.phone ? `Phone: ${formData.phone}\n` : ''}
          ${formData.service ? `Service Needed: ${formData.service}\n` : ''}
          Message:
          ${formData.message}
        `,
        subject: `New Service Request: ${formData.service || 'General Inquiry'}`,
      };

      try {
        
        await this.dataService.contactEmail('info@liftednetcom.com',emailContent);
        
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

}


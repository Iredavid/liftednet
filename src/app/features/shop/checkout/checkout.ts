import { Component, OnInit, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ProductService } from '../../../shared/services/product.service';
// import { CartItem } from '../../../shared/models/product.model';

interface ShippingOption {
  id: string;
  name: string;
  description: string;
  price: number;
  estimatedDays: string;
}

interface PaymentMethod {
  id: string;
  name: string;
}

interface State {
  code: string;
  name: string;
}

@Component({
  selector: 'app-checkout',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './checkout.html',
  styleUrl: './checkout.scss'
})
export class Checkout implements OnInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private productService = inject(ProductService);

  // Signals for reactive state management
  currentStep = signal(1);
  isProcessing = signal(false);
  cartItems = computed(() => this.productService.cartItems());

  // Form
  checkoutForm!: FormGroup;

  // Configuration data
  states: State[] = [
    { code: 'AL', name: 'Alabama' },
    { code: 'AK', name: 'Alaska' },
    { code: 'AZ', name: 'Arizona' },
    { code: 'AR', name: 'Arkansas' },
    { code: 'CA', name: 'California' },
    { code: 'CO', name: 'Colorado' },
    { code: 'CT', name: 'Connecticut' },
    { code: 'DE', name: 'Delaware' },
    { code: 'FL', name: 'Florida' },
    { code: 'GA', name: 'Georgia' },
    { code: 'HI', name: 'Hawaii' },
    { code: 'ID', name: 'Idaho' },
    { code: 'IL', name: 'Illinois' },
    { code: 'IN', name: 'Indiana' },
    { code: 'IA', name: 'Iowa' },
    { code: 'KS', name: 'Kansas' },
    { code: 'KY', name: 'Kentucky' },
    { code: 'LA', name: 'Louisiana' },
    { code: 'ME', name: 'Maine' },
    { code: 'MD', name: 'Maryland' },
    { code: 'MA', name: 'Massachusetts' },
    { code: 'MI', name: 'Michigan' },
    { code: 'MN', name: 'Minnesota' },
    { code: 'MS', name: 'Mississippi' },
    { code: 'MO', name: 'Missouri' },
    { code: 'MT', name: 'Montana' },
    { code: 'NE', name: 'Nebraska' },
    { code: 'NV', name: 'Nevada' },
    { code: 'NH', name: 'New Hampshire' },
    { code: 'NJ', name: 'New Jersey' },
    { code: 'NM', name: 'New Mexico' },
    { code: 'NY', name: 'New York' },
    { code: 'NC', name: 'North Carolina' },
    { code: 'ND', name: 'North Dakota' },
    { code: 'OH', name: 'Ohio' },
    { code: 'OK', name: 'Oklahoma' },
    { code: 'OR', name: 'Oregon' },
    { code: 'PA', name: 'Pennsylvania' },
    { code: 'RI', name: 'Rhode Island' },
    { code: 'SC', name: 'South Carolina' },
    { code: 'SD', name: 'South Dakota' },
    { code: 'TN', name: 'Tennessee' },
    { code: 'TX', name: 'Texas' },
    { code: 'UT', name: 'Utah' },
    { code: 'VT', name: 'Vermont' },
    { code: 'VA', name: 'Virginia' },
    { code: 'WA', name: 'Washington' },
    { code: 'WV', name: 'West Virginia' },
    { code: 'WI', name: 'Wisconsin' },
    { code: 'WY', name: 'Wyoming' }
  ];

  shippingOptions: ShippingOption[] = [
    {
      id: 'standard',
      name: 'Standard Shipping',
      description: 'Free shipping on orders over $75',
      price: 0,
      estimatedDays: '5-7 business days'
    },
    {
      id: 'express',
      name: 'Express Shipping',
      description: 'Faster delivery',
      price: 15.99,
      estimatedDays: '2-3 business days'
    },
    {
      id: 'overnight',
      name: 'Overnight Shipping',
      description: 'Next business day delivery',
      price: 29.99,
      estimatedDays: '1 business day'
    }
  ];

  paymentMethods: PaymentMethod[] = [
    { id: 'card', name: 'Credit/Debit Card' },
    { id: 'paypal', name: 'PayPal' }
  ];

  // Cart configuration
  readonly taxRate = 0.08; // 8% tax

  ngOnInit() {
    // Redirect to cart if no items
    if (this.cartItems().length === 0) {
      this.router.navigate(['/shop/cart']);
      return;
    }

    this.initializeForm();
  }

  private initializeForm() {
    this.checkoutForm = this.fb.group({
      // Contact Information
      email: ['', [Validators.required, Validators.email]],
      phone: [''],

      // Shipping Address
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      address: ['', Validators.required],
      apartment: [''],
      city: ['', Validators.required],
      state: ['', Validators.required],
      zipCode: ['', Validators.required],

      // Shipping Method
      shippingMethod: ['standard', Validators.required],

      // Payment Method
      paymentMethod: ['card', Validators.required],

      // Card Information
      cardNumber: [''],
      expiryDate: [''],
      cvv: [''],
      cardName: [''],

      // Billing
      sameAsShipping: [true]
    });

    // Set up conditional validators
    this.checkoutForm.get('paymentMethod')?.valueChanges.subscribe(method => {
      this.updatePaymentValidators(method);
    });

    // Initialize payment validators
    this.updatePaymentValidators('card');
  }

  private updatePaymentValidators(paymentMethod: string) {
    const cardNumber = this.checkoutForm.get('cardNumber');
    const expiryDate = this.checkoutForm.get('expiryDate');
    const cvv = this.checkoutForm.get('cvv');
    const cardName = this.checkoutForm.get('cardName');

    if (paymentMethod === 'card') {
      cardNumber?.setValidators([Validators.required, Validators.pattern(/^\d{4}\s\d{4}\s\d{4}\s\d{4}$/)]);
      expiryDate?.setValidators([Validators.required, Validators.pattern(/^\d{2}\/\d{2}$/)]);
      cvv?.setValidators([Validators.required, Validators.pattern(/^\d{3,4}$/)]);
      cardName?.setValidators([Validators.required]);
    } else {
      cardNumber?.clearValidators();
      expiryDate?.clearValidators();
      cvv?.clearValidators();
      cardName?.clearValidators();
    }

    cardNumber?.updateValueAndValidity();
    expiryDate?.updateValueAndValidity();
    cvv?.updateValueAndValidity();
    cardName?.updateValueAndValidity();
  }

  // Step navigation
  nextStep() {
    if (this.currentStep() < 3) {
      if (this.validateCurrentStep()) {
        this.currentStep.set(this.currentStep() + 1);
      }
    }
  }

  previousStep() {
    if (this.currentStep() > 1) {
      this.currentStep.set(this.currentStep() - 1);
    }
  }

  goToStep(step: number) {
    this.currentStep.set(step);
  }

  private validateCurrentStep(): boolean {
    const step = this.currentStep();
    
    if (step === 1) {
      // Validate shipping information
      const shippingFields = ['email', 'firstName', 'lastName', 'address', 'city', 'state', 'zipCode'];
      return this.validateFields(shippingFields);
    } else if (step === 2) {
      // Validate payment information
      const paymentMethod = this.checkoutForm.get('paymentMethod')?.value;
      if (paymentMethod === 'card') {
        const cardFields = ['cardNumber', 'expiryDate', 'cvv', 'cardName'];
        return this.validateFields(cardFields);
      }
      return true;
    }
    
    return true;
  }

  private validateFields(fieldNames: string[]): boolean {
    let isValid = true;
    
    fieldNames.forEach(fieldName => {
      const field = this.checkoutForm.get(fieldName);
      if (field) {
        field.markAsTouched();
        if (field.invalid) {
          isValid = false;
        }
      }
    });
    
    return isValid;
  }

  // Form validation helpers
  isFieldInvalid(fieldName: string): boolean {
    const field = this.checkoutForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  // Order calculations
  getSubtotal(): string {
    const subtotal = this.cartItems().reduce((total: number, item: { product: { price: number; }; quantity: number; }) => 
      total + (item.product.price * item.quantity), 0
    );
    return subtotal.toFixed(2);
  }

  getShippingCost(): number {
    const shippingMethodId = this.checkoutForm.get('shippingMethod')?.value;
    const option = this.shippingOptions.find(opt => opt.id === shippingMethodId);
    
    if (option?.id === 'standard') {
      const subtotal = parseFloat(this.getSubtotal());
      return subtotal >= 75 ? 0 : 9.99;
    }
    
    return option?.price || 0;
  }

  getTax(): string {
    const subtotal = parseFloat(this.getSubtotal());
    return (subtotal * this.taxRate).toFixed(2);
  }

  getTotal(): string {
    const subtotal = parseFloat(this.getSubtotal());
    const shipping = this.getShippingCost();
    const tax = parseFloat(this.getTax());
    return (subtotal + shipping + tax).toFixed(2);
  }

  // Helper methods for review step
  getPaymentMethodName(): string {
    const methodId = this.checkoutForm.get('paymentMethod')?.value;
    return this.paymentMethods.find(method => method.id === methodId)?.name || '';
  }

  getShippingMethodName(): string {
    const methodId = this.checkoutForm.get('shippingMethod')?.value;
    return this.shippingOptions.find(option => option.id === methodId)?.name || '';
  }

  getLastFourDigits(): string {
    const cardNumber = this.checkoutForm.get('cardNumber')?.value || '';
    return cardNumber.replace(/\s/g, '').slice(-4);
  }

  // Form submission
  onSubmit() {
    if (this.checkoutForm.valid && this.currentStep() === 3) {
      this.processOrder();
    }
  }

  private processOrder() {
    this.isProcessing.set(true);
    
    // Simulate order processing
    setTimeout(() => {
      // Clear cart
      this.productService.clearCart();
      
      // Navigate to success page (you can create this)
      this.router.navigate(['/shop/order-success']);
      
      this.isProcessing.set(false);
    }, 2000);
  }
}

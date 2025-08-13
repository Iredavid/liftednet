import { Component, OnInit, signal, computed, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface OrderItem {
  productId: string;
  name: string;
  sku: string;
  price: number;
  quantity: number;
  image: string;
}

interface ShippingAddress {
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  phone: string;
}

interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  date: Date;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  shippingAddress: ShippingAddress;
}

@Component({
  selector: 'app-order-management',
  imports: [CommonModule, FormsModule, DatePipe],
  templateUrl: './order-management.html',
  styleUrl: './order-management.scss'
})
export class OrderManagement implements OnInit {
  // Dummy Data for Orders
  private allOrdersData: Order[] = [
    {
      id: 'ORD-001',
      customerName: 'John Smith',
      customerEmail: 'john.smith@example.com',
      date: new Date('2024-07-15T10:30:00Z'),
      items: [
        { productId: 'prod-1', name: 'Cisco Catalyst 2960-X', sku: 'CSCO-2960X', price: 299.99, quantity: 2, image: '/assets/images/cisco-switch.jpg' },
        { productId: 'prod-3', name: 'PaperCut Software', sku: 'PCUT-LIC', price: 199.99, quantity: 1, image: '/assets/images/papercut-software.jpg' }
      ],
      subtotal: 799.97,
      shipping: 15.00,
      tax: 48.00,
      total: 862.97,
      status: 'processing',
      shippingAddress: {
        addressLine1: '123 Main St',
        city: 'Anytown',
        state: 'CA',
        zipCode: '90210',
        country: 'USA',
        phone: '555-123-4567'
      }
    },
    {
      id: 'ORD-002',
      customerName: 'Sarah Johnson',
      customerEmail: 'sarah.j@example.com',
      date: new Date('2024-07-14T14:00:00Z'),
      items: [
        { productId: 'prod-2', name: 'SonicWall TZ370', sku: 'SNWL-TZ370', price: 299.99, quantity: 1, image: '/assets/images/sonicwall-firewall.jpg' }
      ],
      subtotal: 299.99,
      shipping: 10.00,
      tax: 18.00,
      total: 327.99,
      status: 'shipped',
      shippingAddress: {
        addressLine1: '456 Oak Ave',
        city: 'Otherville',
        state: 'NY',
        zipCode: '10001',
        country: 'USA',
        phone: '555-987-6543'
      }
    },
    {
      id: 'ORD-003',
      customerName: 'Mike Davis',
      customerEmail: 'mike.d@example.com',
      date: new Date('2024-07-13T09:15:00Z'),
      items: [
        { productId: 'prod-4', name: 'Ubiquiti WiFi 6 AP', sku: 'UBQT-U6LR', price: 179.99, quantity: 3, image: '/assets/images/ubiquiti-ap.jpg' }
      ],
      subtotal: 539.97,
      shipping: 12.00,
      tax: 32.40,
      total: 584.37,
      status: 'pending',
      shippingAddress: {
        addressLine1: '789 Pine Ln',
        city: 'Smalltown',
        state: 'TX',
        zipCode: '73301',
        country: 'USA',
        phone: '555-111-2222'
      }
    },
    {
      id: 'ORD-004',
      customerName: 'Lisa Wilson',
      customerEmail: 'lisa.w@example.com',
      date: new Date('2024-07-12T16:45:00Z'),
      items: [
        { productId: 'prod-5', name: 'APC UPS', sku: 'APC-UPS1500', price: 449.99, quantity: 1, image: '/assets/images/apc-ups.jpg' },
        { productId: 'prod-6', name: 'Windows Server 2022', sku: 'MS-WS2022', price: 799.99, quantity: 1, image: '/assets/images/windows-server.jpg' }
      ],
      subtotal: 1249.98,
      shipping: 20.00,
      tax: 75.00,
      total: 1344.98,
      status: 'delivered',
      shippingAddress: {
        addressLine1: '101 Elm St',
        city: 'Big City',
        state: 'FL',
        zipCode: '33101',
        country: 'USA',
        phone: '555-333-4444'
      }
    },
    {
      id: 'ORD-005',
      customerName: 'David Brown',
      customerEmail: 'david.b@example.com',
      date: new Date('2024-07-11T11:00:00Z'),
      items: [
        { productId: 'prod-1', name: 'Cisco Catalyst 2960-X', sku: 'CSCO-2960X', price: 299.99, quantity: 1, image: '/assets/images/cisco-switch.jpg' }
      ],
      subtotal: 299.99,
      shipping: 10.00,
      tax: 18.00,
      total: 327.99,
      status: 'processing',
      shippingAddress: {
        addressLine1: '222 River Rd',
        city: 'Rivertown',
        state: 'GA',
        zipCode: '30303',
        country: 'USA',
        phone: '555-555-6666'
      }
    },
    {
      id: 'ORD-006',
      customerName: 'Emily White',
      customerEmail: 'emily.w@example.com',
      date: new Date('2024-07-10T08:00:00Z'),
      items: [
        { productId: 'prod-3', name: 'PaperCut Software', sku: 'PCUT-LIC', price: 199.99, quantity: 2, image: '/assets/images/papercut-software.jpg' },
        { productId: 'prod-4', name: 'Ubiquiti WiFi 6 AP', sku: 'UBQT-U6LR', price: 179.99, quantity: 1, image: '/assets/images/ubiquiti-ap.jpg' }
      ],
      subtotal: 579.97,
      shipping: 12.00,
      tax: 34.80,
      total: 626.77,
      status: 'pending',
      shippingAddress: {
        addressLine1: '333 Lake Dr',
        city: 'Lakewood',
        state: 'WA',
        zipCode: '98101',
        country: 'USA',
        phone: '555-777-8888'
      }
    }
  ];

  // Signals for state management
  allOrders = signal<Order[]>([]);
  filteredOrders = signal<Order[]>([]);
  showOrderDetailModal = signal(false);
  selectedOrder = signal<Order | null>(null);
  newStatus: Order['status'] = 'pending';

  // Filters and Pagination
  searchTerm: string = '';
  selectedStatus: Order['status'] | '' = '';
  selectedDate: string = ''; // Format: YYYY-MM-DD
  currentPage = signal(1);
  itemsPerPage = 10;

  // Computed properties for pagination
  totalOrders = computed(() => this.filteredOrders().length);
  totalPages = computed(() => Math.ceil(this.totalOrders() / this.itemsPerPage));

  ngOnInit() {
    this.loadOrders();
  }

  private loadOrders() {
    // In a real application, this would fetch data from an API
    this.allOrders.set(this.allOrdersData);
    this.filterOrders();
  }

  // Filtering and Sorting
  filterOrders() {
    let orders = this.allOrders();

    // Apply search term
    if (this.searchTerm) {
      orders = orders.filter(order =>
        order.id.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        order.customerName.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        order.customerEmail.toLowerCase().includes(this.searchTerm.toLowerCase())
      );
    }

    // Apply status filter
    if (this.selectedStatus) {
      orders = orders.filter(order => order.status === this.selectedStatus);
    }

    // Apply date filter
    if (this.selectedDate) {
      const filterDate = new Date(this.selectedDate);
      orders = orders.filter(order => {
        const orderDate = new Date(order.date);
        return orderDate.toDateString() === filterDate.toDateString();
      });
    }

    this.filteredOrders.set(orders);
    this.currentPage.set(1); // Reset to first page on filter change
  }

  // Pagination
  getPaginatedOrders(): Order[] {
    const startIndex = (this.currentPage() - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    return this.filteredOrders().slice(startIndex, endIndex);
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }

  getStartIndex(): number {
    return (this.currentPage() - 1) * this.itemsPerPage;
  }

  getEndIndex(): number {
    const endIndex = this.currentPage() * this.itemsPerPage;
    return Math.min(endIndex, this.totalOrders());
  }

  getPageNumbers(): number[] {
    const pages = [];
    for (let i = 1; i <= this.totalPages(); i++) {
      pages.push(i);
    }
    return pages;
  }

  // Order Actions
  viewOrder(order: Order) {
    this.selectedOrder.set(order);
    this.newStatus = order.status; // Set initial status for update
    this.showOrderDetailModal.set(true);
  }

  editOrder(order: Order) {
    // In a real application, this would navigate to an order edit form
    console.log('Edit Order:', order.id);
    alert(`Editing order ${order.id}. (Not implemented in this demo)`);
  }

  deleteOrder(order: Order) {
    if (confirm(`Are you sure you want to delete order: ${order.id}?`)) {
      this.allOrders.set(this.allOrders().filter(o => o.id !== order.id));
      this.filterOrders(); // Re-filter and re-paginate
      alert(`Order ${order.id} deleted.`);
    }
  }

  updateOrderStatus() {
    if (this.selectedOrder()) {
      const orderId = this.selectedOrder()!.id;
      this.allOrders.update(orders =>
        orders.map(order =>
          order.id === orderId ? { ...order, status: this.newStatus } : order
        )
      );
      this.filterOrders(); // Re-filter and re-paginate
      this.selectedOrder.update(order => order ? { ...order, status: this.newStatus } : null);
      alert(`Order ${orderId} status updated to ${this.newStatus}.`);
      this.closeOrderDetailModal();
    }
  }

  closeOrderDetailModal() {
    this.showOrderDetailModal.set(false);
    this.selectedOrder.set(null);
  }

  trackByOrderId(index: number, order: Order): string {
    return order.id;
  }
}


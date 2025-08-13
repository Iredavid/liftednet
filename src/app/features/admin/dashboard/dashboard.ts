import { Component, OnInit, signal, computed, inject, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ProductService } from '../../../shared/services/product.service';

interface DashboardMetrics {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  totalCustomers: number;
  lowStockProducts: number;
}

interface TopProduct {
  id: string;
  name: string;
  image: string;
  sales: number;
  revenue: number;
}

interface RecentOrder {
  id: string;
  customerName: string;
  items: number;
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered';
  timeAgo: string;
}

interface LowStockProduct {
  id: string;
  name: string;
  stock: number;
}

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class Dashboard implements OnInit, AfterViewInit {
  private authService = inject(AuthService);
  private productService = inject(ProductService);
  private router = inject(Router);

  @ViewChild('salesChart') salesChartRef!: ElementRef<HTMLCanvasElement>;

  // Signals for reactive state management
  currentUser = computed(() => this.authService.user());
  selectedPeriod = '30days';

  // Dashboard data
  metrics = signal<DashboardMetrics>({
    totalRevenue: 24567,
    totalOrders: 127,
    totalProducts: 6,
    totalCustomers: 89,
    lowStockProducts: 2
  });

  topProducts = signal<TopProduct[]>([
    {
      id: '1',
      name: 'Cisco Catalyst 2960-X',
      image: '/assets/images/cisco-switch.jpg',
      sales: 45,
      revenue: 13485
    },
    {
      id: '2',
      name: 'SonicWall TZ370',
      image: '/assets/images/sonicwall-firewall.jpg',
      sales: 32,
      revenue: 9598
    },
    {
      id: '3',
      name: 'PaperCut Software',
      image: '/assets/images/papercut-software.jpg',
      sales: 28,
      revenue: 5597
    },
    {
      id: '4',
      name: 'Ubiquiti WiFi 6 AP',
      image: '/assets/images/ubiquiti-ap.jpg',
      sales: 24,
      revenue: 4318
    }
  ]);

  recentOrders = signal<RecentOrder[]>([
    {
      id: 'ORD-001',
      customerName: 'John Smith',
      items: 3,
      total: 1299.97,
      status: 'processing',
      timeAgo: '2 hours ago'
    },
    {
      id: 'ORD-002',
      customerName: 'Sarah Johnson',
      items: 1,
      total: 299.99,
      status: 'shipped',
      timeAgo: '4 hours ago'
    },
    {
      id: 'ORD-003',
      customerName: 'Mike Davis',
      items: 2,
      total: 579.98,
      status: 'pending',
      timeAgo: '6 hours ago'
    },
    {
      id: 'ORD-004',
      customerName: 'Lisa Wilson',
      items: 1,
      total: 199.99,
      status: 'delivered',
      timeAgo: '1 day ago'
    }
  ]);

  lowStockProducts = signal<LowStockProduct[]>([
    {
      id: '1',
      name: 'Cisco Catalyst 2960-X',
      stock: 3
    },
    {
      id: '2',
      name: 'APC Smart-UPS',
      stock: 1
    }
  ]);

  ngOnInit() {
    this.loadDashboardData();
  }

  ngAfterViewInit() {
    this.initializeSalesChart();
  }

  private loadDashboardData() {
    console.log('Loading dashboard data...');
  }

  private initializeSalesChart() {
    if (!this.salesChartRef) return;

    const canvas = this.salesChartRef.nativeElement;
    const ctx = canvas.getContext('2d');
    
    if (!ctx) return;

    // Simple chart implementation
    // In a real application, you might use Chart.js or similar
    this.drawSalesChart(ctx, canvas.width, canvas.height);
  }

  private drawSalesChart(ctx: CanvasRenderingContext2D, width: number, height: number) {
    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Sample data for the last 7 days
    const data = [1200, 1900, 3000, 5000, 2000, 3000, 4500];
    const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

    const padding = 40;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;
    const maxValue = Math.max(...data);

    // Draw axes
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;
    
    // Y-axis
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, height - padding);
    ctx.stroke();

    // X-axis
    ctx.beginPath();
    ctx.moveTo(padding, height - padding);
    ctx.lineTo(width - padding, height - padding);
    ctx.stroke();

    // Draw data line
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 3;
    ctx.beginPath();

    data.forEach((value, index) => {
      const x = padding + (index * chartWidth) / (data.length - 1);
      const y = height - padding - (value / maxValue) * chartHeight;

      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });

    ctx.stroke();

    // Draw data points
    ctx.fillStyle = '#3b82f6';
    data.forEach((value, index) => {
      const x = padding + (index * chartWidth) / (data.length - 1);
      const y = height - padding - (value / maxValue) * chartHeight;

      ctx.beginPath();
      ctx.arc(x, y, 4, 0, 2 * Math.PI);
      ctx.fill();
    });

    // Draw labels
    ctx.fillStyle = '#6b7280';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';

    labels.forEach((label, index) => {
      const x = padding + (index * chartWidth) / (data.length - 1);
      ctx.fillText(label, x, height - padding + 20);
    });
  }

  updateChartData() {
    // Update chart based on selected period
    setTimeout(() => {
      this.initializeSalesChart();
    }, 100);
  }

  // Navigation methods
  navigateToProducts() {
    this.router.navigate(['/admin/products']);
  }

  navigateToOrders() {
    this.router.navigate(['/admin/orders']);
  }

  navigateToCustomers() {
    this.router.navigate(['/admin/customers']);
  }

  navigateToReports() {
    this.router.navigate(['/admin/reports']);
  }
}

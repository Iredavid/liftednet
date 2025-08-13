import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';

interface ContentBlock {
  id: string;
  title: string;
  type: 'text' | 'image' | 'html';
  content: string;
  lastUpdated: Date;
}

@Component({
  selector: 'app-content-management',
  imports: [CommonModule, FormsModule, ReactiveFormsModule, DatePipe],
  templateUrl: './content-management.html',
  styleUrl: './content-management.scss'
})
export class ContentManagement implements OnInit {
  private allContentData: ContentBlock[] = [
    {
      id: 'content-1',
      title: 'Homepage Hero Text',
      type: 'text',
      content: 'Your Trusted Partner in IT Solutions',
      lastUpdated: new Date('2024-07-10T10:00:00Z')
    },
    {
      id: 'content-2',
      title: 'About Us Image',
      type: 'image',
      content: '/assets/images/about-us-banner.jpg',
      lastUpdated: new Date('2024-07-11T11:30:00Z')
    },
    {
      id: 'content-3',
      title: 'Footer Copyright',
      type: 'text',
      content: '&copy; 2024 LiftedNet. All rights reserved.',
      lastUpdated: new Date('2024-07-12T14:00:00Z')
    },
    {
      id: 'content-4',
      title: 'Homepage Services HTML',
      type: 'html',
      content: '<h2>Our Core Services</h2><p>We provide comprehensive IT solutions...</p>',
      lastUpdated: new Date('2024-07-13T09:00:00Z')
    }
  ];

  allContent = signal<ContentBlock[]>([]);
  filteredContent = signal<ContentBlock[]>([]);
  showContentModal = signal(false);
  isEditMode = signal(false);
  selectedContentId = signal<string | null>(null);
  contentForm: FormGroup;

  searchTerm: string = '';
  selectedType: ContentBlock['type'] | '' = '';
  currentPage = signal(1);
  itemsPerPage = 10;

  totalContent = computed(() => this.filteredContent().length);
  totalPages = computed(() => Math.ceil(this.totalContent() / this.itemsPerPage));

  constructor(private fb: FormBuilder) {
    this.contentForm = this.fb.group({
      id: [''],
      title: ['', Validators.required],
      type: ['', Validators.required],
      content: ['', Validators.required]
    });
  }

  ngOnInit() {
    this.loadContent();
  }

  private loadContent() {
    this.allContent.set(this.allContentData);
    this.filterContent();
  }

  filterContent() {
    let content = this.allContent();

    if (this.searchTerm) {
      content = content.filter(block =>
        block.title.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        block.content.toLowerCase().includes(this.searchTerm.toLowerCase())
      );
    }

    if (this.selectedType) {
      content = content.filter(block => block.type === this.selectedType);
    }

    this.filteredContent.set(content);
    this.currentPage.set(1);
  }

  getPaginatedContent(): ContentBlock[] {
    const startIndex = (this.currentPage() - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    return this.filteredContent().slice(startIndex, endIndex);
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
    return Math.min(endIndex, this.totalContent());
  }

  getPageNumbers(): number[] {
    const pages = [];
    for (let i = 1; i <= this.totalPages(); i++) {
      pages.push(i);
    }
    return pages;
  }

  openContentModal(content?: ContentBlock) {
    this.showContentModal.set(true);
    if (content) {
      this.isEditMode.set(true);
      this.selectedContentId.set(content.id);
      this.contentForm.patchValue(content);
    } else {
      this.isEditMode.set(false);
      this.selectedContentId.set(null);
      this.contentForm.reset();
    }
  }

  closeContentModal() {
    this.showContentModal.set(false);
    this.contentForm.reset();
  }

  saveContent() {
    if (this.contentForm.valid) {
      const newContent: ContentBlock = { ...this.contentForm.value, lastUpdated: new Date() };
      if (this.isEditMode()) {
        this.allContent.update(content =>
          content.map(block => (block.id === newContent.id ? newContent : block))
        );
        alert('Content updated successfully!');
      } else {
        newContent.id = 'content-' + (this.allContent().length + 1);
        this.allContent.update(content => [...content, newContent]);
        alert('Content added successfully!');
      }
      this.filterContent();
      this.closeContentModal();
    } else {
      this.contentForm.markAllAsTouched();
    }
  }

  editContent(content: ContentBlock) {
    this.openContentModal(content);
  }

  deleteContent(content: ContentBlock) {
    if (confirm(`Are you sure you want to delete content: ${content.title}?`)) {
      this.allContent.set(this.allContent().filter(block => block.id !== content.id));
      this.filterContent();
      alert('Content deleted successfully!');
    }
  }

  trackByContentId(index: number, content: ContentBlock): string {
    return content.id;
  }
}

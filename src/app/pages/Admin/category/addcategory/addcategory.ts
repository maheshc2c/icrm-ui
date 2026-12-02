import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Form } from '../../../../shared/form/form';
import { Header } from '../../../../layout/header/header';
import { Sidebar } from '../../../../layout/sidebar/sidebar';
import { Pageheader } from '../../../../shared/pageheader/pageheader';
import { Categoryservice } from '../../../../service/categoryservice';
import { Breadcrumb } from '../../../../models/breadcrumb';

@Component({
  selector: 'app-addcategory',
  standalone: true,
  imports: [CommonModule, Form, Header, Sidebar, Pageheader],
  templateUrl: './addcategory.html',
  styleUrls: ['./addcategory.css']
})
export class AddcategoryComponent implements OnInit {
  @Input() modalMode = false;
  @Input() editIdInput: number | null = null;
  @Output() modalDone = new EventEmitter<boolean>();
  /* ================= HEADER ================= */
  headerTitle: string = 'Add Business Unit';
  headerBreadcrumbs: Breadcrumb[] = [];

  /* ================= FORM STATE ================= */
  isEditMode: boolean = false;
  categoryId: number | null = null;
  model: any = {};

  /* ================= FORM FIELDS ================= */
  categoryFields: any[] = [
    {
      name: 'categoryName',
      label: 'Business Unit Name',
      placeholder: 'Enter business unit name',
      type: 'text',
      required: true
    },
    {
      name: 'categoryDescription',
      label: 'Description',
      placeholder: 'Enter description',
      type: 'text',
      required: true
    }
  ];

  constructor(
    private categoryService: Categoryservice,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    const id = this.editIdInput ?? (this.route.snapshot.paramMap.get('id') ? Number(this.route.snapshot.paramMap.get('id')) : null);

    if (id) {
      this.setupEditMode(+id);
    } else {
      this.setupCreateMode();
    }
  }

  /* ================= MODE SETUP ================= */
  private setupEditMode(id: number): void {
    this.isEditMode = true;
    this.categoryId = id;

    this.headerTitle = 'Edit Business Unit';
    this.headerBreadcrumbs = [
      { label: 'Home', route: '/admindashboard' },
      { label: 'Manage Product', route: '/admin/category' },
      { label: 'Category', route: '/admin/category' },
      { label: 'Edit Business Unit' }
    ];

    this.loadCategory(id);
  }

  private setupCreateMode(): void {
    this.isEditMode = false;

    this.headerTitle = 'Add Business Unit';
    this.headerBreadcrumbs = [
      { label: 'Home', route: '/admindashboard' },
      { label: 'Manage Product', route: '/admin/category' },
      { label: 'Category', route: '/admin/category' },
      { label: 'Add Business Unit' }
    ];
  }

  /* ================= LOAD CATEGORY FOR EDIT ================= */
  loadCategory(id: number): void {
    console.log('Loading category for edit, ID:', id);
    
    this.categoryService.getCategories().subscribe({
      next: (categories: any[]) => {
        const category = categories.find(c => c.categoryId === id);
        if (category) {
          this.model = {
            categoryName: category.categoryName,
            categoryDescription: category.categoryDescription
          };
          console.log('Category loaded:', this.model);
        } else {
          alert('Category not found');
          this.router.navigate(['/admin/category']);
        }
      },
      error: (err: any) => {
        console.error('Failed to load category:', err);
        alert('Failed to load category');
      }
    });
  }

  /* ================= SAVE CATEGORY ================= */
  saveCategory(data: any): void {
    console.log('========== SAVING CATEGORY ==========');
    console.log('Form data received:', data);
    console.log('Is Edit Mode:', this.isEditMode);

    if (!data.categoryName || !data.categoryDescription) {
      alert('Please fill in all required fields');
      return;
    }

    if (this.isEditMode && this.categoryId) {
      // Update existing category
      this.categoryService.updateCategory(this.categoryId, data).subscribe({
        next: (response) => {
          console.log('Category updated:', response);
          alert('Category updated successfully!');
          if (this.modalMode) { this.modalDone.emit(true); } else { this.router.navigate(['/admin/category']); }
        },
        error: (err) => {
          console.error('Update failed:', err);
          alert('Failed to update category');
        }
      });
    } else {
      // Create new category
      this.categoryService.createCategory(data).subscribe({
        next: (response) => {
          console.log('Category created:', response);
          if (this.modalMode) { this.modalDone.emit(true); } else { this.router.navigate(['/admin/category']); }
        },
        error: (err) => {
          console.error('Create failed:', err);
          alert('Failed to create category');
        }
      });
    }
  }

  /* ================= CANCEL ================= */
  onCancel(): void {
    if (this.modalMode) { this.modalDone.emit(false); } else { this.router.navigate(['/admin/category']); }
  }
}

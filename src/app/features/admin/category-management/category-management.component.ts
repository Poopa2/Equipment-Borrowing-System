import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Category } from '../../../core/models/category.model';
import { CategoryService } from '../../../core/services/category.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatCardComponent } from '../../../shared/components/stat-card/stat-card.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-category-management-page',
  standalone: true,
  imports: [ConfirmDialogComponent, MatIconModule, PageHeaderComponent, ReactiveFormsModule, StatCardComponent, StatusBadgeComponent],
  template: `
    <app-page-header
      title="จัดการประเภทอุปกรณ์"
      breadcrumb="หน้าหลัก › หมวดหมู่"
      subtitle="จัดการหมวดหมู่เพื่อให้ค้นหาและจัดรายงานอุปกรณ์ได้ง่ายขึ้น"
    >
      <button class="button" type="button" (click)="startCreate()">
        <mat-icon aria-hidden="true">add</mat-icon>
        เพิ่มประเภทใหม่
      </button>
    </app-page-header>

    <section class="metric-grid">
      <app-stat-card label="ประเภททั้งหมด" [value]="categories().length" note="ประเภท" icon="category" tone="blue" />
      <app-stat-card label="ใช้งานได้" [value]="categories().length" note="ประเภท" icon="check_circle" tone="green" />
    </section>

    @if (formVisible()) {
      <form class="form-panel section-gap" [formGroup]="form" (ngSubmit)="save()">
        <h2>{{ editingCategory() ? 'แก้ไขหมวดหมู่' : 'เพิ่มหมวดหมู่' }}</h2>
        @if (errorMessage()) {
          <div class="alert error">{{ errorMessage() }}</div>
        }
        <div class="form-grid">
          <label>
            <span>ชื่อหมวดหมู่</span>
            <input formControlName="name" />
            @if (form.controls.name.touched && form.controls.name.invalid) {
              <small class="field-error">กรุณากรอกชื่อหมวดหมู่</small>
            }
          </label>
          <label>
            <span>คำอธิบาย</span>
            <input formControlName="description" />
          </label>
        </div>
        <div class="actions">
          <button class="button secondary" type="button" (click)="cancelEdit()" [disabled]="isSubmitting()">ยกเลิก</button>
          <button class="button" type="submit" [disabled]="form.invalid || isSubmitting()">
            <mat-icon aria-hidden="true">save</mat-icon>
            {{ isSubmitting() ? 'กำลังบันทึก...' : 'บันทึก' }}
          </button>
        </div>
      </form>
    }

    <div class="table-wrap section-gap">
      <table>
        <thead><tr><th>#</th><th>ชื่อประเภท</th><th>คำอธิบาย</th><th>สถานะ</th><th>จัดการ</th></tr></thead>
        <tbody>
          @for (category of categories(); track category.id) {
            <tr>
              <td>{{ category.id }}</td>
              <td><mat-icon aria-hidden="true">category</mat-icon> {{ category.name }}</td>
              <td>{{ category.description || '-' }}</td>
              <td><app-status-badge status="active" /></td>
              <td>
                <div class="row-actions">
                  <button class="icon-button" type="button" aria-label="แก้ไข" (click)="startEdit(category)">
                    <mat-icon aria-hidden="true">edit</mat-icon>
                  </button>
                  <button class="icon-button" type="button" aria-label="ลบ" (click)="askDelete(category)">
                    <mat-icon aria-hidden="true">delete</mat-icon>
                  </button>
                </div>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>

    <app-confirm-dialog
      [open]="!!deletingCategory()"
      title="ยืนยันการลบหมวดหมู่"
      [message]="'ต้องการลบ ' + (deletingCategory()?.name || '') + ' หรือไม่'"
      confirmLabel="ลบ"
      (confirm)="deleteCategory()"
      (cancel)="deletingCategory.set(null)"
    />
  `,
})
export class CategoryManagementComponent implements OnInit {
  private readonly categoryService = inject(CategoryService);
  private readonly formBuilder = inject(FormBuilder);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly categories = signal<Category[]>([]);
  protected readonly formVisible = signal(false);
  protected readonly editingCategory = signal<Category | null>(null);
  protected readonly deletingCategory = signal<Category | null>(null);
  protected readonly isSubmitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly form = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(120)]],
    description: [''],
  });

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.categoryService.getCategories().subscribe({
      next: (categories) => this.categories.set(categories),
      error: (error: Error) => this.errorMessage.set(error.message),
    });
  }

  protected startCreate(): void {
    this.errorMessage.set(null);
    this.editingCategory.set(null);
    this.form.reset({ name: '', description: '' });
    this.formVisible.set(true);
  }

  protected startEdit(category: Category): void {
    this.errorMessage.set(null);
    this.editingCategory.set(category);
    this.form.reset({ name: category.name, description: category.description ?? '' });
    this.formVisible.set(true);
  }

  protected cancelEdit(): void {
    this.formVisible.set(false);
    this.editingCategory.set(null);
    this.errorMessage.set(null);
  }

  protected save(): void {
    this.form.markAllAsTouched();

    if (this.form.invalid) {
      return;
    }

    const value = this.form.getRawValue();
    const payload = {
      name: value.name.trim(),
      description: value.description.trim() || null,
    };
    const editing = this.editingCategory();
    const request$ = editing
      ? this.categoryService.updateCategory(editing.id, payload)
      : this.categoryService.createCategory(payload);

    this.isSubmitting.set(true);
    this.errorMessage.set(null);
    request$.subscribe({
      next: () => {
        this.snackBar.open('บันทึกหมวดหมู่สำเร็จ', 'ปิด', { duration: 2500 });
        this.cancelEdit();
        this.load();
      },
      error: (error: Error) => {
        this.errorMessage.set(error.message);
        this.snackBar.open(error.message, 'ปิด', { duration: 4500 });
        this.isSubmitting.set(false);
      },
      complete: () => this.isSubmitting.set(false),
    });
  }

  protected askDelete(category: Category): void {
    this.deletingCategory.set(category);
  }

  protected deleteCategory(): void {
    const category = this.deletingCategory();

    if (!category) {
      return;
    }

    this.categoryService.deleteCategory(category.id).subscribe({
      next: () => {
        this.snackBar.open('ลบหมวดหมู่สำเร็จ', 'ปิด', { duration: 2500 });
        this.deletingCategory.set(null);
        this.load();
      },
      error: (error: Error) => {
        this.errorMessage.set(error.message);
        this.snackBar.open(error.message, 'ปิด', { duration: 4500 });
        this.deletingCategory.set(null);
      },
    });
  }
}

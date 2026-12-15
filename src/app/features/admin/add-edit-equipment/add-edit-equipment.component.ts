import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin, map, Observable, of, switchMap } from 'rxjs';
import { AssetSource } from '../../../core/models/asset-source.model';
import { Category } from '../../../core/models/category.model';
import {
  AcquisitionMethod,
  Equipment,
  EquipmentConditionStatus,
  EquipmentDocument,
  EquipmentImage,
} from '../../../core/models/equipment.model';
import { AssetSourceService } from '../../../core/services/asset-source.service';
import { CategoryService } from '../../../core/services/category.service';
import { EquipmentService } from '../../../core/services/equipment.service';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';

interface ImageDraft {
  imageUrl: string;
  previewUrl: string;
  fileName?: string;
  file?: File;
  isMain: boolean;
}

interface DocumentDraft {
  file: File;
}

@Component({
  selector: 'app-add-edit-equipment-page',
  standalone: true,
  imports: [CommonModule, MatIconModule, PageHeaderComponent, ReactiveFormsModule, RouterLink],
  template: `
    <app-page-header
      [title]="isEditMode() ? 'แก้ไขอุปกรณ์' : 'เพิ่มอุปกรณ์ใหม่'"
      breadcrumb="หน้าหลัก › จัดการอุปกรณ์ › เพิ่ม / แก้ไขอุปกรณ์"
      subtitle="กรอกข้อมูลพื้นฐาน รายละเอียด แหล่งที่มา รูปภาพ และเอกสารประกอบ"
    >
      <a class="button secondary" routerLink="/admin/equipments">
        <mat-icon aria-hidden="true">arrow_back</mat-icon>
        กลับไปหน้ารายการ
      </a>
    </app-page-header>

    @if (errorMessage()) {
      <div class="alert error">{{ errorMessage() }}</div>
    }

    <form class="form-panel" [formGroup]="form" (ngSubmit)="save()">
      <h2>ข้อมูลอุปกรณ์</h2>
      <div class="form-grid">
        <label>
          <span>ชื่ออุปกรณ์</span>
          <input formControlName="name" placeholder="เช่น โน้ตบุ๊ก ASUS Vivobook 15" />
          @if (form.controls.name.touched && form.controls.name.invalid) {
            <small class="field-error">กรุณากรอกชื่ออุปกรณ์</small>
          }
        </label>
        <label>
          <span>Serial Number</span>
          <input formControlName="serialNumber" placeholder="SN-LAP-2024-015" />
        </label>
        <label>
          <span>หมวดหมู่</span>
          <select formControlName="categoryId">
            @for (category of categories(); track category.id) {
              <option [ngValue]="category.id">{{ category.name }}</option>
            }
          </select>
        </label>
        <label>
          <span>สภาพอุปกรณ์</span>
          <select formControlName="conditionStatus">
            @for (option of conditionOptions; track option.value) {
              <option [value]="option.value">{{ option.label }}</option>
            }
          </select>
        </label>
      </div>
      <label>
        <span>คำอธิบาย / รายละเอียด</span>
        <textarea rows="4" formControlName="description"></textarea>
      </label>

      @if (!isEditMode()) {
        <h2>ข้อมูลการได้มา</h2>
        <div class="form-grid">
          <label>
            <span>แหล่งที่มา</span>
            <select formControlName="assetSourceId">
              @for (source of assetSources(); track source.id) {
                <option [ngValue]="source.id">{{ source.sourceName }}</option>
              }
            </select>
          </label>
          <label>
            <span>วันที่ได้มา</span>
            <input type="date" formControlName="acquisitionDate" />
          </label>
          <label>
            <span>วิธีได้มา</span>
            <select formControlName="acquisitionMethod">
              @for (option of acquisitionMethodOptions; track option.value) {
                <option [value]="option.value">{{ option.label }}</option>
              }
            </select>
          </label>
          <label>
            <span>เลขเอกสาร</span>
            <input formControlName="documentNo" />
          </label>
          <label>
            <span>รหัสครุภัณฑ์</span>
            <input formControlName="assetCode" />
          </label>
          <label>
            <span>ปีงบประมาณ</span>
            <input type="number" formControlName="budgetYear" />
          </label>
          <label>
            <span>ราคา</span>
            <input type="number" min="0" step="0.01" formControlName="price" />
          </label>
        </div>
      } @else {
        <div class="alert info">การแก้ไขอุปกรณ์ใช้ DTO ของ backend สำหรับข้อมูลพื้นฐานเท่านั้น ข้อมูล acquisition เดิมยังคงอยู่</div>
      }

      <h2>รูปภาพอุปกรณ์</h2>
      @if (existingImages().length) {
        <div class="equipment-grid">
          @for (image of existingImages(); track image.id) {
            <article class="card">
              <img [src]="image.imageUrl" [alt]="'รูปอุปกรณ์ ' + image.id" />
              <div class="actions">
                <span class="status" [class.success]="image.isMain" [class.neutral]="!image.isMain">{{ image.isMain ? 'รูปหลัก' : 'รูปประกอบ' }}</span>
              </div>
            </article>
          }
        </div>
      }

      <div class="toolbar-card">
        <label>
          <span>เพิ่มรูปด้วย URL</span>
          <input formControlName="newImageUrl" placeholder="https://example.com/equipment.jpg" />
        </label>
        <button class="button secondary" type="button" (click)="addImageUrl()">
          <mat-icon aria-hidden="true">add_photo_alternate</mat-icon>
          เพิ่ม URL
        </button>
        <label>
          <span>อัปโหลดรูปจากเครื่อง</span>
          <input type="file" accept="image/jpeg,image/png,image/webp" multiple (change)="onFilesSelected($event)" />
        </label>
      </div>

      @if (imageDrafts().length) {
        <div class="equipment-grid">
          @for (image of imageDrafts(); track image.previewUrl) {
            <article class="card">
              <img [src]="image.previewUrl" [alt]="image.fileName || image.imageUrl" />
              <p class="muted">{{ image.fileName || image.imageUrl }}</p>
              <div class="actions">
                <button class="button secondary compact" type="button" (click)="setMainImage(image)">ตั้งเป็นรูปหลัก</button>
                <button class="button danger compact" type="button" (click)="removeImageDraft(image)">ลบ</button>
              </div>
              @if (image.isMain) {
                <span class="status success">รูปหลัก</span>
              }
            </article>
          }
        </div>
      }

      <h2>เอกสารประกอบ</h2>
      @if (existingDocuments().length) {
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ไฟล์</th>
                <th>ประเภท</th>
                <th>ขนาด</th>
                <th>วันที่อัปโหลด</th>
                <th>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              @for (document of existingDocuments(); track document.id) {
                <tr>
                  <td><a [href]="document.fileUrl" target="_blank" rel="noopener">{{ document.fileName }}</a></td>
                  <td>{{ document.contentType }}</td>
                  <td>{{ formatFileSize(document.fileSize) }}</td>
                  <td>{{ document.uploadedAt | date: 'medium' }}</td>
                  <td>
                    <button class="button danger compact" type="button" [disabled]="isSubmitting()" (click)="deleteDocument(document)">
                      ลบ
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      } @else {
        <p class="muted">ยังไม่มีเอกสารประกอบ</p>
      }

      <div class="toolbar-card">
        <label>
          <span>คำอธิบายเอกสาร</span>
          <input formControlName="documentDescription" placeholder="เช่น ใบจัดซื้อ / ใบส่งมอบ" />
        </label>
        <label>
          <span>เลือกไฟล์เอกสาร</span>
          <input
            type="file"
            accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
            multiple
            (change)="onDocumentsSelected($event)"
          />
        </label>
      </div>

      @if (documentDrafts().length) {
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ไฟล์ที่รออัปโหลด</th>
                <th>ขนาด</th>
                <th>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              @for (document of documentDrafts(); track document.file.name) {
                <tr>
                  <td>{{ document.file.name }}</td>
                  <td>{{ formatFileSize(document.file.size) }}</td>
                  <td>
                    <button class="button danger compact" type="button" (click)="removeDocumentDraft(document)">
                      ลบ
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }

      <div class="actions">
        <a class="button secondary" routerLink="/admin/equipments">ยกเลิก</a>
        <button class="button" type="submit" [disabled]="form.invalid || isSubmitting()">
          <mat-icon aria-hidden="true">save</mat-icon>
          {{ isSubmitting() ? 'กำลังบันทึก...' : 'บันทึกข้อมูล' }}
        </button>
      </div>
    </form>
  `,
})
export class AddEditEquipmentComponent implements OnInit {
  private readonly assetSourceService = inject(AssetSourceService);
  private readonly categoryService = inject(CategoryService);
  private readonly equipmentService = inject(EquipmentService);
  private readonly formBuilder = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  private readonly maxImageFileSize = 5 * 1024 * 1024;
  private readonly maxDocumentFileSize = 10 * 1024 * 1024;
  private readonly allowedImageExtensions = ['jpg', 'jpeg', 'png', 'webp'];
  private readonly allowedDocumentExtensions = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'jpg', 'jpeg', 'png'];

  protected readonly conditionOptions: { label: string; value: EquipmentConditionStatus }[] = [
    { label: 'ปกติ', value: 'Normal' },
    { label: 'ชำรุด', value: 'Damaged' },
    { label: 'ซ่อมบำรุง', value: 'Maintenance' },
    { label: 'สูญหาย', value: 'Lost' },
  ];
  protected readonly acquisitionMethodOptions: { label: string; value: AcquisitionMethod }[] = [
    { label: 'จัดซื้อ', value: 'Purchase' },
    { label: 'บริจาค', value: 'Donation' },
    { label: 'โอนย้าย', value: 'Transfer' },
    { label: 'บันทึกเดิม', value: 'ExistingRecord' },
  ];
  protected readonly categories = signal<Category[]>([]);
  protected readonly assetSources = signal<AssetSource[]>([]);
  protected readonly existingImages = signal<EquipmentImage[]>([]);
  protected readonly existingDocuments = signal<EquipmentDocument[]>([]);
  protected readonly imageDrafts = signal<ImageDraft[]>([]);
  protected readonly documentDrafts = signal<DocumentDraft[]>([]);
  protected readonly isEditMode = signal(false);
  protected readonly isSubmitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly form = this.formBuilder.nonNullable.group({
    name: ['', Validators.required],
    serialNumber: [''],
    categoryId: [0, Validators.required],
    conditionStatus: ['Normal' as EquipmentConditionStatus, Validators.required],
    description: [''],
    assetSourceId: [0],
    acquisitionDate: [this.today()],
    acquisitionMethod: ['Purchase' as AcquisitionMethod],
    documentNo: [''],
    assetCode: [''],
    budgetYear: [new Date().getFullYear()],
    price: [0],
    newImageUrl: [''],
    documentDescription: [''],
  });

  private equipmentId = 0;

  ngOnInit(): void {
    this.equipmentId = Number(this.route.snapshot.paramMap.get('id'));
    this.isEditMode.set(Number.isFinite(this.equipmentId) && this.equipmentId > 0);

    this.categoryService.getCategories().subscribe({
      next: (categories) => {
        this.categories.set(categories);
        if (!this.form.controls.categoryId.value && categories[0]) {
          this.form.controls.categoryId.setValue(categories[0].id);
        }
      },
      error: (error: Error) => this.errorMessage.set(error.message),
    });
    this.assetSourceService.getAssetSources().subscribe({
      next: (sources) => {
        this.assetSources.set(sources);
        if (!this.form.controls.assetSourceId.value && sources[0]) {
          this.form.controls.assetSourceId.setValue(sources[0].id);
        }
      },
      error: (error: Error) => this.errorMessage.set(error.message),
    });

    if (this.isEditMode()) {
      this.equipmentService.getEquipment(this.equipmentId).subscribe({
        next: (equipment) => this.patchEquipment(equipment),
        error: (error: Error) => this.errorMessage.set(error.message),
      });
    }
  }

  protected addImageUrl(): void {
    const imageUrl = this.form.controls.newImageUrl.value.trim();

    if (!imageUrl) {
      return;
    }

    this.imageDrafts.update((images) => [
      ...images,
      {
        imageUrl,
        previewUrl: imageUrl,
        isMain: !this.existingImages().some((image) => image.isMain) && !images.some((image) => image.isMain),
      },
    ]);
    this.form.controls.newImageUrl.setValue('');
  }

  protected onFilesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    const validFiles = files.filter((file) => this.isAllowedFile(file, this.allowedImageExtensions, this.maxImageFileSize));

    if (validFiles.length !== files.length) {
      this.snackBar.open('รองรับเฉพาะ jpg, png, webp และขนาดไม่เกิน 5MB ต่อไฟล์', 'ปิด', { duration: 3500 });
    }

    this.imageDrafts.update((images) => [
      ...images,
      ...validFiles.map((file, index) => ({
        imageUrl: '',
        previewUrl: URL.createObjectURL(file),
        fileName: file.name,
        file,
        isMain:
          index === 0 &&
          !this.existingImages().some((image) => image.isMain) &&
          !images.some((image) => image.isMain),
      })),
    ]);
    input.value = '';
  }

  protected onDocumentsSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    const validFiles = files.filter((file) =>
      this.isAllowedFile(file, this.allowedDocumentExtensions, this.maxDocumentFileSize)
    );

    if (validFiles.length !== files.length) {
      this.snackBar.open('รองรับ pdf, doc, docx, xls, xlsx, jpg, png และขนาดไม่เกิน 10MB ต่อไฟล์', 'ปิด', {
        duration: 4500,
      });
    }

    this.documentDrafts.update((documents) => [...documents, ...validFiles.map((file) => ({ file }))]);
    input.value = '';
  }

  protected removeImageDraft(image: ImageDraft): void {
    if (image.file) {
      URL.revokeObjectURL(image.previewUrl);
    }

    this.imageDrafts.update((images) => {
      const remaining = images.filter((item) => item !== image);

      if (image.isMain && remaining[0]) {
        return remaining.map((item, index) => ({ ...item, isMain: index === 0 }));
      }

      return remaining;
    });
  }

  protected removeDocumentDraft(document: DocumentDraft): void {
    this.documentDrafts.update((documents) => documents.filter((item) => item !== document));
  }

  protected setMainImage(image: ImageDraft): void {
    this.imageDrafts.update((images) => images.map((item) => ({ ...item, isMain: item === image })));
  }

  protected deleteDocument(document: EquipmentDocument): void {
    if (!confirm(`ต้องการลบเอกสาร "${document.fileName}" ใช่หรือไม่?`)) {
      return;
    }

    this.isSubmitting.set(true);
    this.equipmentService.deleteDocument(this.equipmentId, document.id).subscribe({
      next: () => {
        this.existingDocuments.update((documents) => documents.filter((item) => item.id !== document.id));
        this.snackBar.open('ลบเอกสารสำเร็จ', 'ปิด', { duration: 2500 });
      },
      error: (error: Error) => {
        this.errorMessage.set(error.message);
        this.snackBar.open(error.message, 'ปิด', { duration: 4500 });
      },
      complete: () => this.isSubmitting.set(false),
    });
  }

  protected formatFileSize(bytes: number): string {
    if (bytes < 1024) {
      return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  }

  protected save(): void {
    this.form.markAllAsTouched();

    if (this.form.invalid) {
      return;
    }

    const value = this.form.getRawValue();
    const basePayload = {
      name: value.name.trim(),
      serialNumber: value.serialNumber.trim() || null,
      description: value.description.trim() || null,
      conditionStatus: value.conditionStatus,
      categoryId: Number(value.categoryId),
    };
    const request$ = this.isEditMode()
      ? this.equipmentService.updateEquipment(this.equipmentId, basePayload)
      : this.equipmentService.createEquipment({
          ...basePayload,
          acquisition: {
            assetSourceId: Number(value.assetSourceId),
            acquisitionDate: new Date(value.acquisitionDate).toISOString(),
            acquisitionMethod: value.acquisitionMethod,
            documentNo: value.documentNo.trim() || null,
            assetCode: value.assetCode.trim() || null,
            budgetYear: value.budgetYear || null,
            price: value.price || null,
            createdByUserId: null,
          },
        });

    this.isSubmitting.set(true);
    this.errorMessage.set(null);
    request$
      .pipe(switchMap((equipment) => this.uploadPendingAssets(equipment)))
      .subscribe({
        next: () => {
          this.snackBar.open('บันทึกอุปกรณ์สำเร็จ', 'ปิด', { duration: 2500 });
          void this.router.navigateByUrl('/admin/equipments');
        },
        error: (error: Error) => {
          this.errorMessage.set(error.message);
          this.snackBar.open(error.message, 'ปิด', { duration: 4500 });
          this.isSubmitting.set(false);
        },
        complete: () => this.isSubmitting.set(false),
      });
  }

  private uploadPendingAssets(equipment: Equipment): Observable<Equipment> {
    const uploadOperations: Observable<unknown>[] = [];
    const urlImages = this.imageDrafts().filter((image) => image.imageUrl);
    const fileImageDrafts = this.getFileImageDrafts();
    const documentFiles = this.documentDrafts().map((document) => document.file);
    const documentDescription = this.form.controls.documentDescription.value.trim() || null;

    urlImages.forEach((image) => {
      uploadOperations.push(
        this.equipmentService.addImage(equipment.id, {
          imageUrl: image.imageUrl,
          isMain: image.isMain,
        })
      );
    });

    if (fileImageDrafts.length) {
      uploadOperations.push(
        this.equipmentService.uploadImages(
          equipment.id,
          fileImageDrafts.map((image) => image.file),
          fileImageDrafts[0].isMain
        )
      );
    }

    if (documentFiles.length) {
      uploadOperations.push(this.equipmentService.uploadDocuments(equipment.id, documentFiles, documentDescription));
    }

    if (!uploadOperations.length) {
      return of(equipment);
    }

    return forkJoin(uploadOperations).pipe(map(() => equipment));
  }

  private getFileImageDrafts(): Array<ImageDraft & { file: File }> {
    return this.imageDrafts()
      .filter((image): image is ImageDraft & { file: File } => !!image.file)
      .sort((first, second) => Number(second.isMain) - Number(first.isMain));
  }

  private patchEquipment(equipment: Equipment): void {
    const acquisition = equipment.acquisitions?.[0];

    this.existingImages.set(equipment.images ?? []);
    this.existingDocuments.set(equipment.documents ?? []);
    this.form.patchValue({
      name: equipment.name,
      serialNumber: equipment.serialNumber ?? '',
      categoryId: equipment.categoryId,
      conditionStatus: equipment.conditionStatus,
      description: equipment.description ?? '',
      assetSourceId: acquisition?.assetSourceId ?? this.form.controls.assetSourceId.value,
      acquisitionDate: acquisition?.acquisitionDate ? acquisition.acquisitionDate.slice(0, 10) : this.today(),
      acquisitionMethod: acquisition?.acquisitionMethod ?? 'Purchase',
      documentNo: acquisition?.documentNo ?? '',
      assetCode: acquisition?.assetCode ?? equipment.assetCode ?? '',
      budgetYear: acquisition?.budgetYear ?? new Date().getFullYear(),
      price: acquisition?.price ?? 0,
    });
  }

  private isAllowedFile(file: File, extensions: string[], maxSize: number): boolean {
    return extensions.includes(this.getExtension(file.name)) && file.size <= maxSize;
  }

  private getExtension(fileName: string): string {
    return fileName.split('.').pop()?.toLowerCase() ?? '';
  }

  private today(): string {
    return new Date().toISOString().slice(0, 10);
  }
}

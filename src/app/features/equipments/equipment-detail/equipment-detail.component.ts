import { CommonModule } from '@angular/common';
import { Component, computed, HostListener, inject, OnInit, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Equipment } from '../../../core/models/equipment.model';
import { EquipmentService } from '../../../core/services/equipment.service';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { TimelineComponent, TimelineItem } from '../../../shared/components/timeline/timeline.component';

@Component({
  selector: 'app-equipment-detail-page',
  standalone: true,
  imports: [CommonModule, MatIconModule, PageHeaderComponent, RouterLink, StatusBadgeComponent, TimelineComponent],
  template: `
    <app-page-header
      [title]="equipment()?.name || 'รายละเอียดอุปกรณ์'"
      breadcrumb="หน้าหลัก › รายการอุปกรณ์ › รายละเอียดอุปกรณ์"
      subtitle="ตรวจสอบข้อมูลอุปกรณ์ สถานะ และประวัติการใช้งาน"
    >
      <a class="button secondary" routerLink="/equipments">
        <mat-icon aria-hidden="true">arrow_back</mat-icon>
        กลับรายการ
      </a>
    </app-page-header>

    @if (equipment(); as item) {
      <section class="dashboard-grid">
        <article class="detail-panel media-detail-panel">
          @if (mainImageUrl(); as imageUrl) {
            <button class="equipment-hero-media" type="button" (click)="openLightbox(getMainImageIndex())" aria-label="เปิดดูรูปอุปกรณ์ขนาดใหญ่">
              <img [src]="imageUrl" [alt]="item.name" />
            </button>
          } @else {
            <div class="equipment-hero-media placeholder" aria-hidden="true">
              <mat-icon>{{ item.category?.icon || 'devices' }}</mat-icon>
              <span>ยังไม่มีรูปภาพอุปกรณ์</span>
            </div>
          }
          <div class="card-header">
            <div>
              <h2>{{ item.name }}</h2>
              <p class="muted">{{ item.assetCode || item.serialNumber }}</p>
            </div>
            <app-status-badge [status]="item.isAvailable ? 'available' : 'unavailable'" />
          </div>
          <p class="description">{{ item.description }}</p>
          <div class="actions">
            @if (item.isAvailable) {
              <a class="button" [routerLink]="['/borrow', item.id]">
                <mat-icon aria-hidden="true">event_available</mat-icon>
                ขอยืมอุปกรณ์นี้
              </a>
            }
          </div>
        </article>

        <article class="detail-panel">
          <h2>ข้อมูลโดยย่อ</h2>
          <div class="detail-row"><span>Serial Number</span><strong>{{ item.serialNumber || '-' }}</strong></div>
          <div class="detail-row"><span>หมวดหมู่</span><strong>{{ item.category?.name || '-' }}</strong></div>
          <div class="detail-row"><span>สภาพ</span><strong>{{ item.conditionStatus }}</strong></div>
          <div class="detail-row"><span>วันที่เพิ่ม</span><strong>{{ item.createdAt ? (item.createdAt | date: 'mediumDate') : '-' }}</strong></div>
          <div class="detail-row"><span>แหล่งที่มา</span><strong>{{ item.sourceName || '-' }}</strong></div>
        </article>
      </section>

      <section class="dashboard-grid section-gap">
        <article class="chart-card">
          <h2 class="chart-title">รูปภาพทั้งหมด</h2>
          @if (galleryImages().length) {
            <div class="equipment-gallery-grid">
              @for (image of galleryImages(); track image.id; let index = $index) {
                <button class="gallery-thumb" type="button" (click)="openLightbox(index)" [class.main]="image.isMain">
                  <span class="thumb-frame">
                    <img [src]="image.imageUrl" [alt]="item.name + ' รูปที่ ' + (index + 1)" loading="lazy" />
                  </span>
                  <span class="status" [class.success]="image.isMain" [class.neutral]="!image.isMain">
                    {{ image.isMain ? 'รูปหลัก' : 'รูปประกอบ' }}
                  </span>
                </button>
              }
            </div>
          } @else {
            <p class="muted">ยังไม่มีรูปภาพ</p>
          }
        </article>
        <article class="chart-card">
          <h2 class="chart-title">ข้อมูลแหล่งที่มา</h2>
          @if (item.acquisitions?.length) {
            @for (acquisition of item.acquisitions; track acquisition.id) {
              <div class="detail-row"><span>แหล่งที่มา</span><strong>{{ acquisition.sourceName || '-' }}</strong></div>
              <div class="detail-row"><span>วิธีได้มา</span><strong>{{ acquisition.acquisitionMethod }}</strong></div>
              <div class="detail-row"><span>เลขเอกสาร</span><strong>{{ acquisition.documentNo || '-' }}</strong></div>
              <div class="detail-row"><span>ปีงบประมาณ</span><strong>{{ acquisition.budgetYear || '-' }}</strong></div>
              <div class="detail-row"><span>ราคา</span><strong>{{ acquisition.price || '-' }}</strong></div>
            }
          } @else {
            <p class="muted">ไม่พบข้อมูลแหล่งที่มา</p>
          }
        </article>
      </section>

      <section class="chart-card section-gap">
        <h2 class="chart-title">เอกสารประกอบ</h2>
        @if (item.documents?.length) {
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ไฟล์</th>
                  <th>ประเภท</th>
                  <th>ขนาด</th>
                  <th>วันที่อัปโหลด</th>
                </tr>
              </thead>
              <tbody>
                @for (document of item.documents; track document.id) {
                  <tr>
                    <td><a [href]="document.fileUrl" target="_blank" rel="noopener">{{ document.fileName }}</a></td>
                    <td>{{ document.contentType }}</td>
                    <td>{{ formatFileSize(document.fileSize) }}</td>
                    <td>{{ document.uploadedAt | date: 'medium' }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        } @else {
          <p class="muted">ยังไม่มีเอกสารประกอบ</p>
        }
      </section>

      <section class="chart-card section-gap">
        <h2 class="chart-title">ไทม์ไลน์การตรวจสภาพ</h2>
        <app-timeline [items]="timeline()" />
      </section>

      @if (lightboxImage(); as image) {
        <div class="image-lightbox" role="dialog" aria-modal="true" aria-label="ดูรูปอุปกรณ์" (click)="closeLightbox()">
          <button class="icon-button lightbox-close" type="button" aria-label="ปิด" (click)="closeLightbox(); $event.stopPropagation()">
            <mat-icon aria-hidden="true">close</mat-icon>
          </button>

          @if (galleryImages().length > 1) {
            <button class="icon-button lightbox-nav previous" type="button" aria-label="รูปก่อนหน้า" (click)="showPreviousImage(); $event.stopPropagation()">
              <mat-icon aria-hidden="true">chevron_left</mat-icon>
            </button>
            <button class="icon-button lightbox-nav next" type="button" aria-label="รูปถัดไป" (click)="showNextImage(); $event.stopPropagation()">
              <mat-icon aria-hidden="true">chevron_right</mat-icon>
            </button>
          }

          <figure class="lightbox-surface" (click)="$event.stopPropagation()">
            <img [src]="image.imageUrl" [alt]="item.name" />
            <figcaption>
              <strong>{{ item.name }}</strong>
              <span>{{ lightboxPosition() }} / {{ galleryImages().length }}</span>
            </figcaption>
          </figure>
        </div>
      }
    }
  `,
  styles: [
    `
      .media-detail-panel {
        display: grid;
        gap: 18px;
      }

      .equipment-hero-media {
        align-items: center;
        background:
          linear-gradient(135deg, rgb(238 245 255 / 88%), rgb(255 255 255 / 96%)),
          #f8fbff;
        border: 1px solid var(--color-line-soft);
        border-radius: var(--radius-card);
        cursor: zoom-in;
        display: flex;
        height: clamp(280px, 40vw, 420px);
        justify-content: center;
        overflow: hidden;
        padding: 16px;
        width: 100%;
      }

      .equipment-hero-media img {
        height: 100%;
        max-height: 100%;
        max-width: 100%;
        object-fit: contain;
        width: auto;
      }

      .equipment-hero-media.placeholder {
        color: var(--color-brand-600);
        cursor: default;
        flex-direction: column;
        gap: 10px;
        text-align: center;
      }

      .equipment-hero-media.placeholder mat-icon {
        font-size: 72px;
        height: 72px;
        line-height: 72px;
        width: 72px;
      }

      .equipment-hero-media.placeholder span {
        color: var(--color-muted);
        font-weight: 800;
      }

      .equipment-gallery-grid {
        display: grid;
        gap: 14px;
        grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
      }

      .gallery-thumb {
        background: #ffffff;
        border: 1px solid var(--color-line-soft);
        border-radius: var(--radius-card);
        cursor: zoom-in;
        display: grid;
        gap: 10px;
        min-width: 0;
        padding: 8px;
        text-align: left;
      }

      .gallery-thumb:hover,
      .gallery-thumb.main {
        border-color: var(--color-brand-200);
        box-shadow: 0 10px 24px rgb(8 31 68 / 10%);
      }

      .thumb-frame {
        align-items: center;
        aspect-ratio: 4 / 3;
        background: #f8fbff;
        border-radius: calc(var(--radius-card) - 2px);
        display: flex;
        justify-content: center;
        overflow: hidden;
      }

      .thumb-frame img {
        height: 100%;
        object-fit: cover;
        width: 100%;
      }

      .image-lightbox {
        align-items: center;
        background: rgb(4 17 46 / 82%);
        display: grid;
        inset: 0;
        justify-items: center;
        padding: 24px;
        position: fixed;
        z-index: 1000;
      }

      .lightbox-surface {
        display: grid;
        gap: 12px;
        margin: 0;
        max-height: calc(100dvh - 80px);
        max-width: min(1100px, calc(100vw - 48px));
      }

      .lightbox-surface img {
        background: #f8fbff;
        border-radius: var(--radius-card);
        max-height: calc(100dvh - 140px);
        max-width: 100%;
        object-fit: contain;
      }

      .lightbox-surface figcaption {
        align-items: center;
        color: #ffffff;
        display: flex;
        gap: 16px;
        justify-content: space-between;
      }

      .lightbox-close,
      .lightbox-nav {
        position: fixed;
        z-index: 1001;
      }

      .lightbox-close {
        right: 24px;
        top: 24px;
      }

      .lightbox-nav {
        top: 50%;
        transform: translateY(-50%);
      }

      .lightbox-nav.previous {
        left: 24px;
      }

      .lightbox-nav.next {
        right: 24px;
      }

      @media (max-width: 640px) {
        .equipment-hero-media {
          height: 300px;
          padding: 10px;
        }

        .equipment-gallery-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        .image-lightbox {
          padding: 16px;
        }

        .lightbox-surface {
          max-width: calc(100vw - 32px);
        }

        .lightbox-nav.previous {
          left: 12px;
        }

        .lightbox-nav.next {
          right: 12px;
        }
      }
    `,
  ],
})
export class EquipmentDetailComponent implements OnInit {
  private readonly equipmentService = inject(EquipmentService);
  private readonly route = inject(ActivatedRoute);

  protected readonly equipment = signal<Equipment | null>(null);
  protected readonly timeline = signal<TimelineItem[]>([]);
  protected readonly lightboxIndex = signal<number | null>(null);
  protected readonly galleryImages = computed(() => this.equipment()?.images ?? []);
  protected readonly mainImageUrl = computed(() => {
    const equipment = this.equipment();
    const images = this.galleryImages();

    return equipment?.mainImageUrl ?? images.find((image) => image.isMain)?.imageUrl ?? images[0]?.imageUrl ?? null;
  });
  protected readonly lightboxImage = computed(() => {
    const index = this.lightboxIndex();
    const images = this.galleryImages();

    return index === null ? null : images[index] ?? null;
  });
  protected readonly lightboxPosition = computed(() => (this.lightboxIndex() ?? 0) + 1);

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id')) || 1;
    this.equipmentService.getEquipment(id).subscribe((equipment) => {
      this.equipment.set(equipment);
      this.timeline.set(
        (equipment.inspections ?? []).map((inspection) => ({
          title: inspection.isReadyForBorrow ? 'ตรวจสภาพผ่าน' : 'ตรวจสภาพไม่ผ่าน',
          description: inspection.notes || inspection.conditionStatus,
          date: new Date(inspection.inspectionDate).toLocaleString('th-TH'),
          tone: inspection.isReadyForBorrow ? 'success' : 'pending',
          icon: 'fact_check',
        }))
      );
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

  protected getMainImageIndex(): number {
    const images = this.galleryImages();
    const mainUrl = this.mainImageUrl();

    return Math.max(0, images.findIndex((image) => image.imageUrl === mainUrl || image.isMain));
  }

  protected openLightbox(index: number): void {
    if (!this.galleryImages().length) {
      return;
    }

    this.lightboxIndex.set(Math.min(Math.max(index, 0), this.galleryImages().length - 1));
  }

  protected closeLightbox(): void {
    this.lightboxIndex.set(null);
  }

  protected showPreviousImage(): void {
    this.shiftLightboxImage(-1);
  }

  protected showNextImage(): void {
    this.shiftLightboxImage(1);
  }

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    this.closeLightbox();
  }

  @HostListener('document:keydown.arrowleft')
  protected onArrowLeft(): void {
    this.shiftLightboxImage(-1);
  }

  @HostListener('document:keydown.arrowright')
  protected onArrowRight(): void {
    this.shiftLightboxImage(1);
  }

  private shiftLightboxImage(offset: number): void {
    const images = this.galleryImages();
    const currentIndex = this.lightboxIndex();

    if (!images.length || currentIndex === null) {
      return;
    }

    this.lightboxIndex.set((currentIndex + offset + images.length) % images.length);
  }
}

import { CommonModule } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { Equipment } from '../../../core/models/equipment.model';
import { EquipmentService } from '../../../core/services/equipment.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { SearchFilterComponent } from '../../../shared/components/search-filter/search-filter.component';
import { StatCardComponent } from '../../../shared/components/stat-card/stat-card.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-equipment-list-page',
  standalone: true,
  imports: [
    CommonModule,
    EmptyStateComponent,
    MatIconModule,
    PageHeaderComponent,
    RouterLink,
    SearchFilterComponent,
    StatCardComponent,
    StatusBadgeComponent,
  ],
  template: `
    <app-page-header
      title="รายการอุปกรณ์"
      breadcrumb="หน้าหลัก › รายการอุปกรณ์"
      subtitle="ค้นหา ตรวจสอบสถานะ และเริ่มคำขอยืมอุปกรณ์ภายในสถานศึกษา"
    >
      <a class="button" routerLink="/borrow/review">
        <mat-icon aria-hidden="true">fact_check</mat-icon>
        ตรวจสอบคำขอ
      </a>
    </app-page-header>

    <section class="metric-grid">
      <app-stat-card label="อุปกรณ์ทั้งหมด" [value]="equipments().length" note="รายการ" icon="inventory_2" tone="blue" />
      <app-stat-card label="พร้อมให้ยืม" [value]="availableCount()" note="รายการ" icon="check_circle" tone="green" />
      <app-stat-card label="ไม่พร้อมให้ยืม" [value]="unavailableCount()" note="รายการ" icon="hourglass_top" tone="amber" />
    </section>

    <app-search-filter
      placeholder="ค้นหาชื่อหรือ serial number"
      [term]="searchTerm()"
      [status]="availabilityFilter()"
      [statusOptions]="statusOptions"
      (termChange)="searchTerm.set($event)"
      (statusChange)="availabilityFilter.set($event)"
    />

    @if (!filteredEquipments().length) {
      <app-empty-state title="ไม่พบอุปกรณ์" message="ลองเปลี่ยนคำค้นหาหรือตัวกรองสถานะ" icon="inventory_2" />
    } @else {
      <div class="equipment-catalog">
        @for (equipment of filteredEquipments(); track equipment.id) {
          <article class="equipment-list-card">
            @if (getEquipmentImage(equipment); as imageUrl) {
              <img class="equipment-list-media" [src]="imageUrl" [alt]="equipment.name" loading="lazy" />
            } @else {
              <div class="equipment-list-media placeholder" aria-hidden="true">
                <mat-icon>{{ equipment.category?.icon || 'devices' }}</mat-icon>
                <span>ไม่มีรูปภาพ</span>
              </div>
            }

            <div class="equipment-list-body">
              <div class="equipment-list-heading">
                <div>
                  <h2>{{ equipment.name }}</h2>
                  <p>{{ equipment.serialNumber || equipment.assetCode || 'ไม่ระบุ Serial Number' }}</p>
                </div>
                <app-status-badge [status]="getAvailabilityStatus(equipment)" [label]="getAvailabilityLabel(equipment)" />
              </div>

              <div class="equipment-list-meta">
                <span><mat-icon aria-hidden="true">category</mat-icon>{{ equipment.category?.name || equipment.categoryName || 'ไม่ระบุหมวดหมู่' }}</span>
                <span><mat-icon aria-hidden="true">verified</mat-icon>{{ getConditionLabel(equipment.conditionStatus) }}</span>
              </div>

              <p class="description">{{ equipment.description || 'ไม่มีรายละเอียดเพิ่มเติม' }}</p>

              <div class="equipment-list-actions">
                <a class="button secondary" [routerLink]="['/equipments', equipment.id]">
                  <mat-icon aria-hidden="true">visibility</mat-icon>
                  ดูรายละเอียด
                </a>
                @if (isBorrowable(equipment)) {
                  <a class="button" [routerLink]="['/borrow', equipment.id]">
                    <mat-icon aria-hidden="true">event_available</mat-icon>
                    ขอยืม
                  </a>
                } @else {
                  <button class="button secondary" type="button" disabled>
                    <mat-icon aria-hidden="true">block</mat-icon>
                    {{ equipment.conditionStatus === 'Normal' ? 'ถูกยืมอยู่' : 'ไม่พร้อมให้ยืม' }}
                  </button>
                }
              </div>
            </div>
          </article>
        }
      </div>
    }
  `,
  styles: [
    `
      .equipment-catalog {
        display: grid;
        gap: 18px;
        grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      }

      .equipment-list-card {
        background: #ffffff;
        border: 1px solid var(--color-line-soft);
        border-radius: var(--radius-card);
        box-shadow: var(--shadow-card);
        display: grid;
        overflow: hidden;
      }

      .equipment-list-media {
        aspect-ratio: 16 / 10;
        background:
          linear-gradient(135deg, rgb(238 245 255 / 86%), rgb(255 255 255 / 96%)),
          #f8fbff;
        height: auto;
        object-fit: contain;
        padding: 10px;
        width: 100%;
      }

      .equipment-list-media.placeholder {
        align-items: center;
        color: var(--color-brand-600);
        display: grid;
        gap: 8px;
        justify-items: center;
        padding: 0;
      }

      .equipment-list-media.placeholder mat-icon {
        font-size: 54px;
        height: 54px;
        line-height: 54px;
        width: 54px;
      }

      .equipment-list-media.placeholder span {
        color: var(--color-muted);
        font-weight: 800;
      }

      .equipment-list-body {
        display: grid;
        gap: 14px;
        padding: 18px;
      }

      .equipment-list-heading {
        align-items: flex-start;
        display: flex;
        gap: 12px;
        justify-content: space-between;
      }

      .equipment-list-heading h2 {
        font-size: 17px;
        font-weight: 800;
        line-height: 1.3;
        margin: 0;
      }

      .equipment-list-heading p {
        color: var(--color-muted);
        margin: 4px 0 0;
      }

      .equipment-list-meta {
        display: grid;
        gap: 8px;
      }

      .equipment-list-meta span {
        align-items: center;
        color: var(--color-text-soft);
        display: flex;
        font-weight: 700;
        gap: 8px;
        min-width: 0;
      }

      .equipment-list-meta mat-icon {
        color: var(--color-brand-600);
        flex: 0 0 auto;
      }

      .equipment-list-actions {
        align-items: center;
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
      }

      @media (max-width: 640px) {
        .equipment-catalog {
          grid-template-columns: 1fr;
        }

        .equipment-list-heading {
          display: grid;
        }
      }
    `,
  ],
})
export class EquipmentListComponent implements OnInit {
  private readonly equipmentService = inject(EquipmentService);

  protected readonly equipments = signal<Equipment[]>([]);
  protected readonly searchTerm = signal('');
  protected readonly availabilityFilter = signal('all');
  protected readonly statusOptions = [
    { label: 'ทั้งหมด', value: 'all' },
    { label: 'พร้อมให้ยืม', value: 'available' },
    { label: 'ไม่พร้อมให้ยืม', value: 'unavailable' },
  ];
  protected readonly availableCount = computed(() => this.equipments().filter((item) => item.isAvailable).length);
  protected readonly unavailableCount = computed(() => this.equipments().filter((item) => !item.isAvailable).length);
  protected readonly filteredEquipments = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const status = this.availabilityFilter();

    return this.equipments().filter((equipment) => {
      const matchesTerm =
        !term ||
        equipment.name.toLowerCase().includes(term) ||
        (equipment.serialNumber ?? '').toLowerCase().includes(term) ||
        (equipment.assetCode ?? '').toLowerCase().includes(term);
      const matchesStatus =
        status === 'all' ||
        (status === 'available' && equipment.isAvailable) ||
        (status === 'unavailable' && !equipment.isAvailable);

      return matchesTerm && matchesStatus;
    });
  });

  ngOnInit(): void {
    this.equipmentService.getEquipments().subscribe((equipments) => this.equipments.set(equipments));
  }

  protected getEquipmentImage(equipment: Equipment): string | null {
    return (
      equipment.images?.find((image) => image.isMain)?.imageUrl ??
      equipment.images?.[0]?.imageUrl ??
      equipment.mainImageUrl ??
      null
    );
  }

  protected isBorrowable(equipment: Equipment): boolean {
    return equipment.isAvailable && equipment.conditionStatus === 'Normal';
  }

  protected getAvailabilityStatus(equipment: Equipment): string {
    if (this.isBorrowable(equipment)) {
      return 'available';
    }

    if (equipment.conditionStatus === 'Maintenance') {
      return 'maintenance';
    }

    if (equipment.conditionStatus === 'Damaged' || equipment.conditionStatus === 'Lost') {
      return 'danger';
    }

    return 'borrowed';
  }

  protected getAvailabilityLabel(equipment: Equipment): string {
    if (this.isBorrowable(equipment)) {
      return 'พร้อมให้ยืม';
    }

    if (equipment.conditionStatus === 'Maintenance') {
      return 'ซ่อมบำรุง';
    }

    if (equipment.conditionStatus === 'Damaged') {
      return 'ชำรุด';
    }

    if (equipment.conditionStatus === 'Lost') {
      return 'สูญหาย';
    }

    return 'ถูกยืมอยู่';
  }

  protected getConditionLabel(condition: Equipment['conditionStatus']): string {
    const labels: Record<Equipment['conditionStatus'], string> = {
      Normal: 'สภาพปกติ',
      Damaged: 'ชำรุด',
      Maintenance: 'ซ่อมบำรุง',
      Lost: 'สูญหาย',
    };

    return labels[condition];
  }
}

import { CommonModule } from '@angular/common';
import { Component, computed, HostListener, inject, OnInit, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { jsPDF } from 'jspdf';
import autoTable, { CellHookData } from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { BorrowRequest } from '../../../core/models/borrow-request.model';
import { BorrowRequestService } from '../../../core/services/borrow-request.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { SearchFilterComponent } from '../../../shared/components/search-filter/search-filter.component';
import { StatCardComponent } from '../../../shared/components/stat-card/stat-card.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-borrow-management-page',
  standalone: true,
  imports: [CommonModule, ConfirmDialogComponent, MatIconModule, PageHeaderComponent, SearchFilterComponent, StatCardComponent, StatusBadgeComponent],
  template: `
    <app-page-header
      title="คำขอยืมทั้งหมด"
      breadcrumb="หน้าหลัก › คำขอยืมทั้งหมด"
      subtitle="ตรวจสอบ อนุมัติ ปฏิเสธ และติดตามคำขอยืมอุปกรณ์"
    >
      <div class="export-menu" (click)="$event.stopPropagation()">
        <button class="button secondary" type="button" (click)="toggleExportMenu()">
          <mat-icon aria-hidden="true">download</mat-icon>
          ส่งออกข้อมูล
          <mat-icon aria-hidden="true">expand_more</mat-icon>
        </button>
        @if (exportMenuOpen()) {
          <div class="export-menu-panel" role="menu">
            <button type="button" role="menuitem" (click)="exportRequests('xlsx')">
              <mat-icon aria-hidden="true">table_view</mat-icon>
              ส่งออก Excel (.xlsx)
            </button>
            <button type="button" role="menuitem" (click)="exportRequests('pdf')">
              <mat-icon aria-hidden="true">picture_as_pdf</mat-icon>
              ส่งออก PDF (.pdf)
            </button>
          </div>
        }
      </div>
    </app-page-header>

    <section class="metric-grid">
      <app-stat-card label="ทั้งหมด" [value]="requests().length" note="รายการ" icon="assignment" tone="blue" />
      <app-stat-card label="รอดำเนินการ" [value]="countStatus('Pending')" note="รายการ" icon="schedule" tone="amber" />
      <app-stat-card label="อนุมัติแล้ว" [value]="countStatus('Approved')" note="รายการ" icon="check_circle" tone="green" />
      <app-stat-card label="คืนแล้ว" [value]="countStatus('Returned')" note="รายการ" icon="assignment_return" tone="purple" />
    </section>

    <app-search-filter
      placeholder="ค้นหาเลขที่คำขอ ผู้ยืม หรือวัตถุประสงค์"
      [term]="searchTerm()"
      [status]="statusFilter()"
      [statusOptions]="statusOptions"
      (termChange)="searchTerm.set($event)"
      (statusChange)="statusFilter.set($event)"
    />

    <div class="table-wrap">
      <table>
        <thead><tr><th>เลขที่คำขอ</th><th>ผู้ยืม</th><th>อุปกรณ์</th><th>วัตถุประสงค์</th><th>วันที่ยืม</th><th>สถานะ</th><th>จัดการ</th></tr></thead>
        <tbody>
          @for (request of filteredRequests(); track request.id) {
            <tr>
              <td>{{ request.requestNo }}</td>
              <td>{{ request.borrowerName }}</td>
              <td>{{ request.equipmentName }}</td>
              <td>{{ request.purpose || '-' }}</td>
              <td>{{ request.requestedAt | date: 'mediumDate' }}</td>
              <td><app-status-badge [status]="request.status" /></td>
              <td>
                <div class="row-actions">
                  @if (request.status === 'Pending') {
                    <button class="button compact" type="button" (click)="askApprove(request)">อนุมัติ</button>
                    <button class="button secondary compact" type="button" (click)="askReject(request)">ปฏิเสธ</button>
                  } @else {
                    <span class="muted">-</span>
                  }
                </div>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>

    <app-confirm-dialog
      [open]="!!approvingRequest()"
      title="ยืนยันการอนุมัติ"
      [message]="'ต้องการอนุมัติคำขอ ' + (approvingRequest()?.requestNo || '') + ' หรือไม่'"
      confirmLabel="อนุมัติ"
      (confirm)="approve()"
      (cancel)="approvingRequest.set(null)"
    />

    <app-confirm-dialog
      [open]="!!rejectingRequest()"
      title="ยืนยันการปฏิเสธ"
      [message]="'ต้องการปฏิเสธคำขอ ' + (rejectingRequest()?.requestNo || '') + ' ด้วยเหตุผล: ' + rejectReason()"
      confirmLabel="ปฏิเสธ"
      (confirm)="reject()"
      (cancel)="rejectingRequest.set(null)"
    />
  `,
  styles: [
    `
      .export-menu {
        position: relative;
      }

      .export-menu-panel {
        background: #ffffff;
        border: 1px solid var(--color-line-soft);
        border-radius: var(--radius-card);
        box-shadow: var(--shadow-raised);
        display: grid;
        gap: 4px;
        min-width: 220px;
        padding: 8px;
        position: absolute;
        right: 0;
        top: calc(100% + 8px);
        z-index: 30;
      }

      .export-menu-panel button {
        align-items: center;
        background: transparent;
        border: 0;
        border-radius: var(--radius-control);
        color: var(--color-text);
        cursor: pointer;
        display: flex;
        font-weight: 800;
        gap: 10px;
        min-height: 40px;
        padding: 9px 10px;
        text-align: left;
        width: 100%;
      }

      .export-menu-panel button:hover {
        background: var(--color-brand-50);
        color: var(--color-brand-700);
      }

      .export-menu-panel mat-icon {
        color: var(--color-brand-600);
      }

      @media (max-width: 640px) {
        .export-menu,
        .export-menu .button {
          width: 100%;
        }

        .export-menu-panel {
          left: 0;
          right: auto;
          width: 100%;
        }
      }
    `,
  ],
})
export class BorrowManagementComponent implements OnInit {
  private readonly borrowRequestService = inject(BorrowRequestService);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly requests = signal<BorrowRequest[]>([]);
  protected readonly approvingRequest = signal<BorrowRequest | null>(null);
  protected readonly rejectingRequest = signal<BorrowRequest | null>(null);
  protected readonly rejectReason = signal('');
  protected readonly searchTerm = signal('');
  protected readonly statusFilter = signal('all');
  protected readonly exportMenuOpen = signal(false);
  protected readonly statusOptions = [
    { label: 'ทั้งหมด', value: 'all' },
    { label: 'รอดำเนินการ', value: 'Pending' },
    { label: 'อนุมัติแล้ว', value: 'Approved' },
    { label: 'คืนแล้ว', value: 'Returned' },
    { label: 'ปฏิเสธ', value: 'Rejected' },
  ];
  protected readonly filteredRequests = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const status = this.statusFilter();
    return this.requests().filter((request) => {
      const matchesTerm =
        !term ||
        (request.requestNo ?? '').toLowerCase().includes(term) ||
        request.borrowerName.toLowerCase().includes(term) ||
        (request.equipmentName ?? '').toLowerCase().includes(term);
      const matchesStatus = status === 'all' || request.status === status;
      return matchesTerm && matchesStatus;
    });
  });

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.borrowRequestService.getBorrowRequests().subscribe({
      next: (requests) => this.requests.set(requests),
      error: (error: Error) => this.snackBar.open(error.message, 'ปิด', { duration: 4500 }),
    });
  }

  protected countStatus(status: string): number {
    return this.requests().filter((request) => request.status === status).length;
  }

  protected toggleExportMenu(): void {
    this.exportMenuOpen.update((isOpen) => !isOpen);
  }

  @HostListener('document:click')
  protected closeExportMenu(): void {
    this.exportMenuOpen.set(false);
  }

  protected exportRequests(type: 'xlsx' | 'pdf'): void {
    this.exportMenuOpen.set(false);
    const rows = this.filteredRequests();

    if (!rows.length) {
      this.snackBar.open('ไม่พบข้อมูลสำหรับส่งออก', 'ปิด', { duration: 3000 });
      return;
    }

    try {
      const exportRows = rows.map((request) => this.toExportRow(request));

      if (type === 'pdf') {
        this.exportPdf(exportRows);
        this.snackBar.open('ส่งออก PDF สำเร็จ', 'ปิด', { duration: 2500 });
        return;
      }

      const worksheet = XLSX.utils.json_to_sheet(
        exportRows.map((row) => ({
          เลขที่คำขอ: row.requestNo,
          ผู้ยืม: row.borrowerName,
          อุปกรณ์: row.equipment,
          วัตถุประสงค์: row.purpose,
          วันที่ยืม: row.borrowedDate,
          วันที่คืน: row.returnDate,
          สถานะ: row.status,
          ผู้อนุมัติ: row.approver,
        }))
      );

      worksheet['!cols'] = [
        { wch: 18 },
        { wch: 26 },
        { wch: 34 },
        { wch: 36 },
        { wch: 16 },
        { wch: 16 },
        { wch: 16 },
        { wch: 18 },
      ];

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'คำขอยืม');
      XLSX.writeFile(workbook, `borrow-requests-${this.formatFileTimestamp(new Date())}.xlsx`);
      this.snackBar.open('ส่งออก Excel สำเร็จ', 'ปิด', { duration: 2500 });
    } catch {
      this.snackBar.open('ไม่สามารถส่งออกข้อมูลได้', 'ปิด', { duration: 4500 });
    }
  }

  protected askApprove(request: BorrowRequest): void {
    this.approvingRequest.set(request);
  }

  protected approve(): void {
    const request = this.approvingRequest();

    if (!request) {
      return;
    }

    this.borrowRequestService.approveBorrowRequest(request.id, { reason: 'Approved from admin dashboard' }).subscribe({
      next: () => {
        this.snackBar.open('อนุมัติคำขอสำเร็จ', 'ปิด', { duration: 2500 });
        this.approvingRequest.set(null);
        this.load();
      },
      error: (error: Error) => {
        this.snackBar.open(error.message, 'ปิด', { duration: 4500 });
        this.approvingRequest.set(null);
      },
    });
  }

  protected askReject(request: BorrowRequest): void {
    const reason = window.prompt('กรุณาระบุเหตุผลการปฏิเสธ');

    if (!reason?.trim()) {
      return;
    }

    this.rejectReason.set(reason.trim());
    this.rejectingRequest.set(request);
  }

  protected reject(): void {
    const request = this.rejectingRequest();

    if (!request) {
      return;
    }

    this.borrowRequestService.rejectBorrowRequest(request.id, { rejectReason: this.rejectReason() }).subscribe({
      next: () => {
        this.snackBar.open('ปฏิเสธคำขอสำเร็จ', 'ปิด', { duration: 2500 });
        this.rejectingRequest.set(null);
        this.load();
      },
      error: (error: Error) => {
        this.snackBar.open(error.message, 'ปิด', { duration: 4500 });
        this.rejectingRequest.set(null);
      },
    });
  }

  private getEquipmentNames(request: BorrowRequest): string {
    if (request.items?.length) {
      return request.items
        .map((item) => {
          const quantity = item.quantity > 1 ? ` x${item.quantity}` : '';
          return `${item.equipmentNameSnapshot}${quantity}`;
        })
        .join(', ');
    }

    return request.equipmentName || '-';
  }

  private getApproverLabel(request: BorrowRequest): string {
    return request.approvedByUserId ? `User #${request.approvedByUserId}` : '-';
  }

  private getStatusLabel(status: BorrowRequest['status']): string {
    const labels: Record<BorrowRequest['status'], string> = {
      Pending: 'รอดำเนินการ',
      Approved: 'อนุมัติแล้ว',
      Rejected: 'ปฏิเสธ',
      Returned: 'คืนแล้ว',
      Cancelled: 'ยกเลิก',
      Overdue: 'เกินกำหนด',
    };

    return labels[status] ?? status;
  }

  private formatExportDate(value?: string | null): string {
    if (!value) {
      return '-';
    }

    return new Intl.DateTimeFormat('th-TH', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(new Date(value));
  }

  private formatFileTimestamp(value: Date): string {
    const pad = (input: number) => input.toString().padStart(2, '0');

    return `${value.getFullYear()}${pad(value.getMonth() + 1)}${pad(value.getDate())}-${pad(value.getHours())}${pad(value.getMinutes())}`;
  }

  private toExportRow(request: BorrowRequest): BorrowRequestExportRow {
    return {
      requestNo: request.requestNo || '-',
      borrowerName: request.borrowerName || '-',
      equipment: this.getEquipmentNames(request),
      purpose: request.purpose || '-',
      borrowedDate: this.formatExportDate(request.borrowedAt ?? request.requestedAt),
      returnDate: this.formatExportDate(request.returnedAt ?? request.dueDate),
      status: this.getStatusLabel(request.status),
      approver: this.getApproverLabel(request),
    };
  }

  private exportPdf(rows: BorrowRequestExportRow[]): void {
    const exportedAt = new Date();
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    const title = 'รายงานคำขอยืมอุปกรณ์';
    const subtitle = `วันที่ออกรายงาน ${new Intl.DateTimeFormat('th-TH', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(exportedAt)}`;
    const headers = ['เลขที่คำขอ', 'ผู้ยืม', 'อุปกรณ์', 'วัตถุประสงค์', 'วันที่ยืม', 'วันที่คืน', 'สถานะ', 'ผู้อนุมัติ'];
    const body = rows.map((row) => [
      row.requestNo,
      row.borrowerName,
      row.equipment,
      row.purpose,
      row.borrowedDate,
      row.returnDate,
      row.status,
      row.approver,
    ]);

    doc.setProperties({ title });
    this.drawThaiText(doc, title, 14, 10, 160, { fontSize: 16, bold: true, color: '#071733' });
    this.drawThaiText(doc, subtitle, 14, 19, 180, { fontSize: 10, color: '#334155' });

    autoTable(doc, {
      head: [headers],
      body,
      startY: 30,
      margin: { left: 10, right: 10 },
      theme: 'grid',
      styles: {
        cellPadding: 2.2,
        font: 'helvetica',
        fontSize: 7,
        lineColor: [207, 219, 238],
        lineWidth: 0.1,
        minCellHeight: 10,
        overflow: 'linebreak',
        textColor: [255, 255, 255],
        valign: 'top',
      },
      headStyles: {
        fillColor: [0, 78, 234],
        fontStyle: 'bold',
        minCellHeight: 10,
        textColor: [0, 78, 234],
      },
      bodyStyles: {
        fillColor: [255, 255, 255],
        textColor: [255, 255, 255],
      },
      alternateRowStyles: {
        fillColor: [255, 255, 255],
      },
      columnStyles: {
        0: { cellWidth: 25 },
        1: { cellWidth: 34 },
        2: { cellWidth: 44 },
        3: { cellWidth: 55 },
        4: { cellWidth: 25 },
        5: { cellWidth: 25 },
        6: { cellWidth: 24 },
        7: { cellWidth: 28 },
      },
      didDrawCell: (data) => this.drawThaiTableCell(doc, data),
    });

    doc.save(`borrow-requests-${this.formatFileTimestamp(exportedAt)}.pdf`);
  }

  private drawThaiTableCell(doc: jsPDF, data: CellHookData): void {
    if (data.section !== 'head' && data.section !== 'body') {
      return;
    }

    const text = data.cell.raw == null ? '' : String(data.cell.raw);
    const isHead = data.section === 'head';

    this.drawThaiText(doc, text, data.cell.x + 1.6, data.cell.y + 1.7, data.cell.width - 3.2, {
      bold: isHead,
      color: isHead ? '#ffffff' : '#071733',
      fontSize: isHead ? 8 : 7,
      maxHeight: data.cell.height - 3,
    });
  }

  private drawThaiText(
    doc: jsPDF,
    text: string,
    x: number,
    y: number,
    width: number,
    options: { fontSize: number; bold?: boolean; color: string; maxHeight?: number }
  ): void {
    const canvasScale = 3;
    const pxPerMm = 96 / 25.4;
    const canvasWidth = Math.max(1, Math.ceil(width * pxPerMm * canvasScale));
    const fontPx = Math.ceil(options.fontSize * (96 / 72) * canvasScale);
    const lineHeightPx = Math.ceil(fontPx * 1.45);
    const horizontalPaddingPx = 2 * canvasScale;
    const lines = this.wrapThaiText(text, canvasWidth - horizontalPaddingPx * 2, fontPx, options.bold);
    const maxHeightPx = options.maxHeight ? Math.max(lineHeightPx, Math.floor(options.maxHeight * pxPerMm * canvasScale)) : Number.POSITIVE_INFINITY;
    const visibleLineCount = Math.max(1, Math.min(lines.length, Math.floor(maxHeightPx / lineHeightPx)));
    const visibleLines = lines.slice(0, visibleLineCount);
    const canvasHeight = Math.max(lineHeightPx + 4, visibleLines.length * lineHeightPx + 4 * canvasScale);
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');

    if (!context) {
      return;
    }

    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = options.color;
    context.font = `${options.bold ? 700 : 400} ${fontPx}px "Noto Sans Thai", Tahoma, "Leelawadee UI", sans-serif`;
    context.textBaseline = 'top';

    visibleLines.forEach((line, index) => {
      const suffix = index === visibleLineCount - 1 && lines.length > visibleLineCount ? '…' : '';
      context.fillText(`${line}${suffix}`, horizontalPaddingPx, 2 * canvasScale + index * lineHeightPx);
    });

    doc.addImage(canvas.toDataURL('image/png'), 'PNG', x, y, width, canvasHeight / pxPerMm / canvasScale, undefined, 'FAST');
  }

  private wrapThaiText(text: string, maxWidthPx: number, fontPx: number, bold?: boolean): string[] {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    const value = text || '-';

    if (!context) {
      return [value];
    }

    context.font = `${bold ? 700 : 400} ${fontPx}px "Noto Sans Thai", Tahoma, "Leelawadee UI", sans-serif`;

    const parts = value.includes(' ') ? value.split(/(\s+)/).filter(Boolean) : Array.from(value);
    const lines: string[] = [];
    let line = '';

    parts.forEach((part) => {
      const nextLine = `${line}${part}`;

      if (!line || context.measureText(nextLine).width <= maxWidthPx) {
        line = nextLine;
        return;
      }

      lines.push(line.trimEnd());
      line = part.trimStart();
    });

    if (line) {
      lines.push(line.trimEnd());
    }

    return lines.length ? lines : ['-'];
  }
}

interface BorrowRequestExportRow {
  requestNo: string;
  borrowerName: string;
  equipment: string;
  purpose: string;
  borrowedDate: string;
  returnDate: string;
  status: string;
  approver: string;
}

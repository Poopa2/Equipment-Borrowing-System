import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `<span class="status" [ngClass]="tone">{{ label || displayLabel }}</span>`,
})
export class StatusBadgeComponent {
  @Input() status = 'neutral';
  @Input() label = '';

  get tone(): string {
    const normalized = this.status.toLowerCase();

    if (['available', 'active', 'approved', 'success', 'returned', 'completed', 'user', 'normal'].includes(normalized)) {
      return normalized === 'returned' ? 'returned' : 'success';
    }

    if (['pending', 'repairing', 'inprogress', 'in-progress', 'waiting', 'maintenance'].includes(normalized)) {
      return normalized === 'maintenance' ? 'maintenance' : 'pending';
    }

    if (normalized === 'admin') {
      return 'purple';
    }

    if (['damaged', 'lost', 'rejected', 'cancelled', 'canceled', 'unavailable', 'danger', 'overdue'].includes(normalized)) {
      return 'danger';
    }

    if (['borrowed', 'info'].includes(normalized)) {
      return 'info';
    }

    return 'neutral';
  }

  get displayLabel(): string {
    const labels: Record<string, string> = {
      available: 'พร้อมให้ยืม',
      active: 'ใช้งานได้',
      approved: 'อนุมัติแล้ว',
      success: 'สำเร็จ',
      pending: 'รอดำเนินการ',
      rejected: 'ปฏิเสธ',
      returned: 'คืนแล้ว',
      normal: 'ปกติ',
      damaged: 'ชำรุด',
      lost: 'สูญหาย',
      unavailable: 'ไม่พร้อมใช้งาน',
      maintenance: 'ซ่อมบำรุง',
      repairing: 'กำลังซ่อม',
      completed: 'เสร็จสิ้น',
      cancelled: 'ยกเลิก',
      borrowed: 'กำลังยืม',
      overdue: 'เกินกำหนด',
      user: 'นักเรียน/นักศึกษา',
      admin: 'ผู้ดูแลระบบ',
      neutral: 'สถานะทั่วไป',
    };

    return labels[this.status.toLowerCase()] ?? this.status;
  }
}

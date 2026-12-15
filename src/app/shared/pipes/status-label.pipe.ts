import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'statusLabel',
  standalone: true,
})
export class StatusLabelPipe implements PipeTransform {
  transform(status: string | null | undefined): string {
    const value = (status ?? '').toLowerCase();
    const labels: Record<string, string> = {
      pending: 'รอดำเนินการ',
      approved: 'อนุมัติแล้ว',
      rejected: 'ปฏิเสธ',
      returned: 'คืนแล้ว',
      available: 'พร้อมให้ยืม',
      unavailable: 'ไม่พร้อมใช้งาน',
      maintenance: 'ซ่อมบำรุง',
    };

    return labels[value] ?? status ?? '-';
  }
}

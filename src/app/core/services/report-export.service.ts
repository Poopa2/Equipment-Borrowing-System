import { Injectable } from '@angular/core';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

@Injectable({ providedIn: 'root' })
export class ReportExportService {
  async exportThaiReport(reportElement: HTMLElement): Promise<void> {
    const exportedAt = new Date();
    const canvas = await html2canvas(reportElement, {
      backgroundColor: '#ffffff',
      logging: false,
      scale: Math.min(window.devicePixelRatio || 1, 2),
      useCORS: true,
      windowWidth: reportElement.scrollWidth,
    });

    if (!canvas.width || !canvas.height) {
      throw new Error('ไม่สามารถสร้างไฟล์ PDF ได้');
    }

    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 8;
    const imageWidth = pageWidth - margin * 2;
    const imageHeight = (canvas.height * imageWidth) / canvas.width;
    const imageData = canvas.toDataURL('image/png', 1);
    const printableHeight = pageHeight - margin * 2;

    let remainingHeight = imageHeight;
    let imageTop = margin;

    pdf.addImage(imageData, 'PNG', margin, imageTop, imageWidth, imageHeight, undefined, 'FAST');
    remainingHeight -= printableHeight;

    while (remainingHeight > 0) {
      pdf.addPage();
      imageTop -= printableHeight;
      pdf.addImage(imageData, 'PNG', margin, imageTop, imageWidth, imageHeight, undefined, 'FAST');
      remainingHeight -= printableHeight;
    }

    this.downloadPdf(pdf, `รายงานระบบยืมคืนอุปกรณ์-${this.formatFileDate(exportedAt)}.pdf`);
  }

  private downloadPdf(doc: jsPDF, fileName: string): void {
    const pdfBuffer = doc.output('arraybuffer');
    const blob = new Blob([pdfBuffer], { type: 'application/pdf' });

    if (!blob.size) {
      throw new Error('ไม่สามารถสร้างไฟล์ PDF ได้');
    }

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  private formatFileDate(date: Date): string {
    const pad = (value: number) => value.toString().padStart(2, '0');

    return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(
      date.getMinutes()
    )}`;
  }
}

import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable, shareReplay, switchMap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { BorrowRequest } from '../models/borrow-request.model';
import { ChartDatum, DashboardMetric, DashboardSummary } from '../models/dashboard.model';
import { Equipment } from '../models/equipment.model';
import { ReturnRecord } from '../models/return-record.model';
import { EquipmentService } from './equipment.service';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly apiUrl = `${environment.apiUrl}/admin/dashboard`;

  constructor(
    private readonly http: HttpClient,
    private readonly equipmentService: EquipmentService
  ) {}

  getSummary(): Observable<DashboardSummary> {
    return this.http.get<DashboardSummary>(this.apiUrl).pipe(
      map((summary) => ({
        ...summary,
        recentBorrowRequests: summary.recentBorrowRequests.map((request) => this.mapBorrowRequest(request)),
        recentReturnRecords: summary.recentReturnRecords.map((record) => this.mapReturnRecord(record)),
      })),
      shareReplay({ bufferSize: 1, refCount: true })
    );
  }

  getAdminMetrics(): Observable<DashboardMetric[]> {
    return this.getSummary().pipe(
      map((summary) => [
        { label: 'อุปกรณ์ทั้งหมด', value: summary.totalEquipments, note: 'รายการ', icon: 'inventory_2', tone: 'blue' },
        { label: 'พร้อมใช้งาน', value: summary.availableEquipments, note: 'รายการ', icon: 'check_circle', tone: 'green' },
        { label: 'ถูกยืม', value: summary.borrowedEquipments, note: 'รายการ', icon: 'hourglass_top', tone: 'amber' },
        { label: 'ซ่อมบำรุง', value: summary.maintenanceEquipments, note: 'รายการ', icon: 'build', tone: 'red' },
      ])
    );
  }

  getBorrowStatusChart(): Observable<ChartDatum[]> {
    return this.getSummary().pipe(
      map((summary) => [
        { label: 'รอดำเนินการ', value: summary.pendingRequests, tone: 'amber' },
        { label: 'อนุมัติแล้ว', value: summary.approvedRequests, tone: 'green' },
        { label: 'คืนแล้ว', value: summary.returnedRequests, tone: 'purple' },
        { label: 'เกินกำหนด', value: summary.overdueRequests, tone: 'red' },
      ])
    );
  }

  getRecentBorrowRequests(): Observable<BorrowRequest[]> {
    return this.getSummary().pipe(map((summary) => summary.recentBorrowRequests));
  }

  getRecentReturnRecords(): Observable<ReturnRecord[]> {
    return this.getSummary().pipe(map((summary) => summary.recentReturnRecords));
  }

  getPopularEquipments(): Observable<Equipment[]> {
    return this.getSummary().pipe(switchMap(() => this.equipmentService.getEquipments({ pageSize: 5, sort: 'name' })));
  }

  private mapBorrowRequest(request: BorrowRequest): BorrowRequest {
    const firstItem = request.items?.[0];
    const itemCount = request.itemCount ?? request.items?.length ?? 0;

    return {
      ...request,
      borrowerName: request.borrowerName ?? request.borrowerNameSnapshot ?? '-',
      borrowerEmail: request.borrowerEmail ?? request.borrowerEmailSnapshot ?? null,
      itemCount,
      equipmentId: request.equipmentId ?? firstItem?.equipmentId ?? null,
      equipmentName: request.equipmentName ?? firstItem?.equipmentNameSnapshot ?? `${itemCount} รายการ`,
    };
  }

  private mapReturnRecord(record: ReturnRecord): ReturnRecord {
    return {
      ...record,
      returnNo: record.returnNo ?? `RT-${record.id}`,
      conditionStatus: record.conditionStatus ?? record.overallCondition,
      receivedBy: record.receivedBy ?? `User #${record.receivedByUserId}`,
    };
  }
}

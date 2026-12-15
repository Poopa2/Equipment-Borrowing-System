import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CompleteMaintenanceRecord, CreateMaintenanceRecord, MaintenanceRecord, MaintenanceStatus } from '../models/maintenance-record.model';
import { ApiPagination } from '../models/pagination.model';

export interface MaintenanceQueryParams {
  pageIndex?: number;
  pageSize?: number;
  search?: string | null;
  status?: MaintenanceStatus | null;
  equipmentId?: number | null;
}

@Injectable({ providedIn: 'root' })
export class MaintenanceService {
  private readonly apiUrl = `${environment.apiUrl}/maintenance-records`;

  constructor(private readonly http: HttpClient) {}

  getMaintenanceRecords(params: MaintenanceQueryParams = {}): Observable<MaintenanceRecord[]> {
    return this.http
      .get<ApiPagination<MaintenanceRecord>>(this.apiUrl, { params: this.toHttpParams({ pageSize: 100, ...params }) })
      .pipe(map((response) => response.data.map((record) => this.mapMaintenanceRecord(record))));
  }

  getMaintenanceRecord(id: number): Observable<MaintenanceRecord> {
    return this.http.get<MaintenanceRecord>(`${this.apiUrl}/${id}`).pipe(map((record) => this.mapMaintenanceRecord(record)));
  }

  createMaintenanceRecord(record: CreateMaintenanceRecord): Observable<MaintenanceRecord> {
    return this.http.post<MaintenanceRecord>(this.apiUrl, record).pipe(map((response) => this.mapMaintenanceRecord(response)));
  }

  completeMaintenanceRecord(id: number, record: CompleteMaintenanceRecord = { notes: null }): Observable<MaintenanceRecord> {
    return this.http
      .put<MaintenanceRecord>(`${this.apiUrl}/${id}/complete`, record)
      .pipe(map((response) => this.mapMaintenanceRecord(response)));
  }

  get endpoint(): string {
    return this.apiUrl;
  }

  private toHttpParams(params: MaintenanceQueryParams): HttpParams {
    let httpParams = new HttpParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        httpParams = httpParams.set(key, String(value));
      }
    });

    return httpParams;
  }

  private mapMaintenanceRecord(record: MaintenanceRecord): MaintenanceRecord {
    return {
      ...record,
      maintenanceNo: record.maintenanceNo ?? `MT-${record.id}`,
      issue: record.issue ?? record.problemDescription,
      requestedAt: record.requestedAt ?? record.reportedAt,
      completedAt: record.completedAt ?? record.fixedAt ?? null,
    };
  }
}

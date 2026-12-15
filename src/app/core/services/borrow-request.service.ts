import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ApproveBorrowRequest,
  BorrowRequest,
  BorrowRequestStatus,
  CreateBorrowRequest,
  RejectBorrowRequest,
} from '../models/borrow-request.model';
import { ApiPagination } from '../models/pagination.model';

export interface BorrowRequestQueryParams {
  pageIndex?: number;
  pageSize?: number;
  search?: string | null;
  status?: BorrowRequestStatus | null;
  userId?: number | null;
  dateFrom?: string | null;
  dateTo?: string | null;
}

@Injectable({ providedIn: 'root' })
export class BorrowRequestService {
  private readonly apiUrl = `${environment.apiUrl}/borrow-requests`;

  constructor(private readonly http: HttpClient) {}

  getBorrowRequests(params: BorrowRequestQueryParams = {}): Observable<BorrowRequest[]> {
    return this.http
      .get<ApiPagination<BorrowRequest>>(this.apiUrl, { params: this.toHttpParams({ pageSize: 100, ...params }) })
      .pipe(map((response) => response.data.map((request) => this.mapBorrowRequest(request))));
  }

  getBorrowRequest(id: number): Observable<BorrowRequest> {
    return this.http.get<BorrowRequest>(`${this.apiUrl}/${id}`).pipe(map((request) => this.mapBorrowRequest(request)));
  }

  createBorrowRequest(request: CreateBorrowRequest): Observable<BorrowRequest> {
    return this.http.post<BorrowRequest>(this.apiUrl, request).pipe(map((response) => this.mapBorrowRequest(response)));
  }

  approveBorrowRequest(id: number, request: ApproveBorrowRequest = { reason: null }): Observable<BorrowRequest> {
    return this.http.put<BorrowRequest>(`${this.apiUrl}/${id}/approve`, request).pipe(map((response) => this.mapBorrowRequest(response)));
  }

  rejectBorrowRequest(id: number, request: RejectBorrowRequest): Observable<BorrowRequest> {
    return this.http.put<BorrowRequest>(`${this.apiUrl}/${id}/reject`, request).pipe(map((response) => this.mapBorrowRequest(response)));
  }

  cancelBorrowRequest(id: number): Observable<BorrowRequest> {
    return this.http.put<BorrowRequest>(`${this.apiUrl}/${id}/cancel`, {}).pipe(map((response) => this.mapBorrowRequest(response)));
  }

  get endpoint(): string {
    return this.apiUrl;
  }

  private toHttpParams(params: BorrowRequestQueryParams): HttpParams {
    let httpParams = new HttpParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        httpParams = httpParams.set(key, String(value));
      }
    });

    return httpParams;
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
}

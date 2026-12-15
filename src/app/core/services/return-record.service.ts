import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CreateReturnRecord, ReturnRecord } from '../models/return-record.model';

@Injectable({ providedIn: 'root' })
export class ReturnRecordService {
  private readonly apiUrl = `${environment.apiUrl}/return-records`;

  constructor(private readonly http: HttpClient) {}

  getReturnRecords(): Observable<ReturnRecord[]> {
    return this.http.get<ReturnRecord[]>(this.apiUrl).pipe(map((records) => records.map((record) => this.mapReturnRecord(record))));
  }

  getReturnRecord(id: number): Observable<ReturnRecord> {
    return this.http.get<ReturnRecord>(`${this.apiUrl}/${id}`).pipe(map((record) => this.mapReturnRecord(record)));
  }

  createReturnRecord(record: CreateReturnRecord): Observable<ReturnRecord> {
    return this.http.post<ReturnRecord>(this.apiUrl, record).pipe(map((response) => this.mapReturnRecord(response)));
  }

  get endpoint(): string {
    return this.apiUrl;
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

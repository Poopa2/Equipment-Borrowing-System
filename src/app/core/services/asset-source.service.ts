import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AssetSource, CreateAssetSourceRequest, UpdateAssetSourceRequest } from '../models/asset-source.model';

@Injectable({ providedIn: 'root' })
export class AssetSourceService {
  private readonly apiUrl = `${environment.apiUrl}/asset-sources`;

  constructor(private readonly http: HttpClient) {}

  getAssetSources(): Observable<AssetSource[]> {
    return this.http.get<AssetSource[]>(this.apiUrl);
  }

  getAssetSource(id: number): Observable<AssetSource> {
    return this.http.get<AssetSource>(`${this.apiUrl}/${id}`);
  }

  createAssetSource(request: CreateAssetSourceRequest): Observable<AssetSource> {
    return this.http.post<AssetSource>(this.apiUrl, request);
  }

  updateAssetSource(id: number, request: UpdateAssetSourceRequest): Observable<AssetSource> {
    return this.http.put<AssetSource>(`${this.apiUrl}/${id}`, request);
  }

  deleteAssetSource(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  get endpoint(): string {
    return this.apiUrl;
  }
}

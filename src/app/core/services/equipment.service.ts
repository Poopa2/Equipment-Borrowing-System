import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiPagination } from '../models/pagination.model';
import {
  CreateEquipmentImageRequest,
  CreateEquipmentInspectionRequest,
  CreateEquipmentMaintenanceRequest,
  CreateEquipmentRequest,
  Equipment,
  EquipmentAcquisition,
  EquipmentConditionStatus,
  EquipmentDocument,
  EquipmentImage,
  UpdateEquipmentRequest,
} from '../models/equipment.model';
import { MaintenanceRecord } from '../models/maintenance-record.model';

export interface EquipmentQueryParams {
  pageIndex?: number;
  pageSize?: number;
  search?: string | null;
  sort?: string | null;
  categoryId?: number | null;
  conditionStatus?: EquipmentConditionStatus | null;
  isAvailable?: boolean | null;
  sourceId?: number | null;
}

@Injectable({ providedIn: 'root' })
export class EquipmentService {
  private readonly apiUrl = `${environment.apiUrl}/equipments`;
  private readonly mediaBaseUrl = environment.apiUrl.replace(/\/api\/?$/, '');

  constructor(private readonly http: HttpClient) {}

  getEquipments(params: EquipmentQueryParams = {}): Observable<Equipment[]> {
    return this.http
      .get<ApiPagination<Equipment>>(this.apiUrl, { params: this.toHttpParams({ pageSize: 100, ...params }) })
      .pipe(map((response) => response.data.map((equipment) => this.mapEquipment(equipment))));
  }

  getEquipment(id: number): Observable<Equipment> {
    return this.http.get<Equipment>(`${this.apiUrl}/${id}`).pipe(map((equipment) => this.mapEquipment(equipment)));
  }

  createEquipment(request: CreateEquipmentRequest): Observable<Equipment> {
    return this.http.post<Equipment>(this.apiUrl, request).pipe(map((equipment) => this.mapEquipment(equipment)));
  }

  updateEquipment(id: number, request: UpdateEquipmentRequest): Observable<Equipment> {
    return this.http.put<Equipment>(`${this.apiUrl}/${id}`, request).pipe(map((equipment) => this.mapEquipment(equipment)));
  }

  deleteEquipment(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  addImage(id: number, request: CreateEquipmentImageRequest): Observable<EquipmentImage> {
    return this.http
      .post<EquipmentImage>(`${this.apiUrl}/${id}/images`, request)
      .pipe(map((image) => this.mapImage(image)));
  }

  uploadImages(id: number, files: File[], isMain: boolean): Observable<EquipmentImage[]> {
    const formData = new FormData();

    files.forEach((file) => formData.append('files', file));
    formData.append('isMain', String(isMain));

    return this.http
      .post<EquipmentImage[]>(`${this.apiUrl}/${id}/images/upload`, formData)
      .pipe(map((images) => images.map((image) => this.mapImage(image))));
  }

  getDocuments(id: number): Observable<EquipmentDocument[]> {
    return this.http
      .get<EquipmentDocument[]>(`${this.apiUrl}/${id}/documents`)
      .pipe(map((documents) => documents.map((document) => this.mapDocument(document))));
  }

  uploadDocuments(id: number, files: File[], description?: string | null): Observable<EquipmentDocument[]> {
    const formData = new FormData();

    files.forEach((file) => formData.append('files', file));

    if (description) {
      formData.append('description', description);
    }

    return this.http
      .post<EquipmentDocument[]>(`${this.apiUrl}/${id}/documents/upload`, formData)
      .pipe(map((documents) => documents.map((document) => this.mapDocument(document))));
  }

  deleteDocument(id: number, documentId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}/documents/${documentId}`);
  }

  inspectEquipment(id: number, request: CreateEquipmentInspectionRequest): Observable<unknown> {
    return this.http.post(`${this.apiUrl}/${id}/inspect`, request);
  }

  sendToMaintenance(id: number, request: CreateEquipmentMaintenanceRequest): Observable<MaintenanceRecord> {
    return this.http.post<MaintenanceRecord>(`${this.apiUrl}/${id}/maintenance`, {
      equipmentId: id,
      problemDescription: request.problemDescription,
      notes: request.notes ?? null,
    });
  }

  get endpoint(): string {
    return this.apiUrl;
  }

  private toHttpParams(params: EquipmentQueryParams): HttpParams {
    let httpParams = new HttpParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        httpParams = httpParams.set(key, String(value));
      }
    });

    return httpParams;
  }

  private mapEquipment(equipment: Equipment): Equipment {
    const acquisitions = equipment.acquisitions ?? [];
    const acquisition = this.getLatestAcquisition(acquisitions);
    const images = (equipment.images ?? []).map((image) => this.mapImage(image));
    const documents = (equipment.documents ?? []).map((document) => this.mapDocument(document));
    const mainImage = images.find((image) => image.isMain) ?? images[0];

    return {
      ...equipment,
      images,
      documents,
      category: equipment.category ?? {
        id: equipment.categoryId,
        name: equipment.categoryName ?? 'ไม่ระบุหมวดหมู่',
        description: null,
        isActive: true,
      },
      assetCode: equipment.assetCode ?? acquisition?.assetCode ?? null,
      assetSourceId: equipment.assetSourceId ?? acquisition?.assetSourceId ?? null,
      sourceName: equipment.sourceName ?? acquisition?.sourceName ?? null,
      mainImageUrl: this.toMediaUrl(equipment.mainImageUrl) ?? mainImage?.imageUrl ?? null,
    };
  }

  private mapImage(image: EquipmentImage): EquipmentImage {
    return {
      ...image,
      imageUrl: this.toMediaUrl(image.imageUrl) ?? image.imageUrl,
    };
  }

  private mapDocument(document: EquipmentDocument): EquipmentDocument {
    return {
      ...document,
      fileUrl: this.toMediaUrl(document.fileUrl) ?? document.fileUrl,
    };
  }

  private toMediaUrl(url?: string | null): string | null {
    if (!url) {
      return null;
    }

    if (/^(https?:|data:|blob:)/i.test(url)) {
      return url;
    }

    return `${this.mediaBaseUrl}${url.startsWith('/') ? url : `/${url}`}`;
  }

  private getLatestAcquisition(acquisitions: EquipmentAcquisition[]): EquipmentAcquisition | undefined {
    return [...acquisitions].sort((a, b) => Date.parse(b.acquisitionDate) - Date.parse(a.acquisitionDate))[0];
  }
}

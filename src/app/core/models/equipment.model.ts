import type { Category } from './category.model';
import type { AssetSource } from './asset-source.model';
import type { MaintenanceRecord } from './maintenance-record.model';

export type EquipmentConditionStatus = 'Normal' | 'Damaged' | 'Maintenance' | 'Lost';
export type AcquisitionMethod = 'Purchase' | 'Donation' | 'Transfer' | 'ExistingRecord';

export interface Equipment {
  id: number;
  name: string;
  serialNumber?: string | null;
  assetCode?: string | null;
  description?: string | null;
  isAvailable: boolean;
  conditionStatus: EquipmentConditionStatus;
  categoryId: number;
  categoryName?: string | null;
  category?: Category | null;
  assetSourceId?: number | null;
  sourceName?: string | null;
  assetSource?: AssetSource | null;
  mainImageUrl?: string | null;
  createdAt?: string | null;
  images?: EquipmentImage[];
  documents?: EquipmentDocument[];
  acquisitions?: EquipmentAcquisition[];
  inspections?: EquipmentInspection[];
  maintenanceRecords?: MaintenanceRecord[];
}

export interface EquipmentImage {
  id: number;
  imageUrl: string;
  isMain: boolean;
}

export interface EquipmentDocument {
  id: number;
  equipmentId: number;
  fileName: string;
  fileUrl: string;
  contentType: string;
  fileSize: number;
  uploadedAt: string;
  uploadedByUserId: number;
  description?: string | null;
}

export interface EquipmentAcquisition {
  id: number;
  assetSourceId: number;
  sourceName?: string | null;
  acquisitionDate: string;
  acquisitionMethod: AcquisitionMethod;
  documentNo?: string | null;
  assetCode?: string | null;
  budgetYear?: number | null;
  price?: number | null;
  createdByUserId: number;
}

export interface EquipmentInspection {
  id: number;
  equipmentId: number;
  inspectedByUserId: number;
  inspectionDate: string;
  conditionStatus: EquipmentConditionStatus;
  isReadyForBorrow: boolean;
  notes?: string | null;
}

export interface CreateEquipmentRequest {
  name: string;
  serialNumber?: string | null;
  description?: string | null;
  conditionStatus: EquipmentConditionStatus;
  categoryId: number;
  acquisition: CreateEquipmentAcquisitionRequest;
}

export interface CreateEquipmentAcquisitionRequest {
  assetSourceId: number;
  acquisitionDate: string;
  acquisitionMethod: AcquisitionMethod;
  documentNo?: string | null;
  assetCode?: string | null;
  budgetYear?: number | null;
  price?: number | null;
  createdByUserId?: number | null;
}

export interface UpdateEquipmentRequest {
  name: string;
  serialNumber?: string | null;
  description?: string | null;
  conditionStatus: EquipmentConditionStatus;
  categoryId: number;
}

export interface CreateEquipmentImageRequest {
  imageUrl: string;
  isMain: boolean;
}

export interface CreateEquipmentInspectionRequest {
  conditionStatus: EquipmentConditionStatus;
  isReadyForBorrow: boolean;
  notes?: string | null;
}

export interface CreateEquipmentMaintenanceRequest {
  equipmentId?: number;
  problemDescription: string;
  notes?: string | null;
}

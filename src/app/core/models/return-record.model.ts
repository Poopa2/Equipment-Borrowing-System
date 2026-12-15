import type { EquipmentConditionStatus } from './equipment.model';

export interface ReturnRecord {
  id: number;
  returnNo?: string | null;
  returnedAt: string;
  notes?: string | null;
  borrowRequestId: number;
  receivedByUserId: number;
  borrowerName?: string | null;
  equipmentId?: number | null;
  equipmentName?: string | null;
  overallCondition: EquipmentConditionStatus;
  conditionStatus?: EquipmentConditionStatus;
  receivedBy?: string | null;
  isLate: boolean;
}

export interface CreateReturnRecord {
  borrowRequestId: number;
  overallCondition: EquipmentConditionStatus;
  notes?: string | null;
}

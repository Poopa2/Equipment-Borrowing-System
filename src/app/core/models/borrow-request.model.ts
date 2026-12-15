import type { EquipmentConditionStatus } from './equipment.model';
import type { ReturnRecord } from './return-record.model';

export type BorrowRequestStatus = 'Pending' | 'Approved' | 'Rejected' | 'Returned' | 'Cancelled' | 'Overdue';

export interface BorrowRequest {
  id: number;
  requestNo: string;
  userId: number;
  borrowerName: string;
  borrowerNameSnapshot?: string;
  borrowerEmail?: string | null;
  borrowerEmailSnapshot?: string | null;
  borrowerPhone?: string | null;
  purpose?: string | null;
  location?: string | null;
  requestedAt: string;
  borrowedAt?: string | null;
  dueDate?: string | null;
  returnedAt?: string | null;
  status: BorrowRequestStatus;
  rejectReason?: string | null;
  approvedByUserId?: number | null;
  approvedAt?: string | null;
  itemCount: number;
  equipmentId?: number | null;
  equipmentName?: string | null;
  equipmentIsAvailable?: boolean | null;
  items?: BorrowRequestItem[];
  returnRecord?: ReturnRecord | null;
  statusHistories?: BorrowRequestStatusHistory[];
}

export interface CreateBorrowRequest {
  purpose?: string | null;
  dueDate?: string | null;
  items: CreateBorrowRequestItem[];
}

export interface CreateBorrowRequestItem {
  equipmentId: number;
  quantity: number;
}

export interface BorrowRequestItem {
  id: number;
  equipmentId: number;
  quantity: number;
  equipmentNameSnapshot: string;
  serialNumberSnapshot?: string | null;
  conditionBeforeBorrow: EquipmentConditionStatus;
}

export interface BorrowRequestStatusHistory {
  id: number;
  oldStatus?: BorrowRequestStatus | null;
  newStatus: BorrowRequestStatus;
  changedByUserId: number;
  changedAt: string;
  reason?: string | null;
}

export interface ApproveBorrowRequest {
  reason?: string | null;
}

export interface RejectBorrowRequest {
  rejectReason: string;
}

import type { BorrowRequest } from './borrow-request.model';
import type { ReturnRecord } from './return-record.model';

export interface DashboardMetric {
  label: string;
  value: number | string;
  note?: string;
  icon: string;
  tone: 'blue' | 'green' | 'amber' | 'red' | 'purple';
}

export interface DashboardSummary {
  totalEquipments: number;
  availableEquipments: number;
  borrowedEquipments: number;
  maintenanceEquipments: number;
  lostEquipments: number;
  pendingRequests: number;
  approvedRequests: number;
  returnedRequests: number;
  overdueRequests: number;
  totalMaintenance: number;
  recentBorrowRequests: BorrowRequest[];
  recentReturnRecords: ReturnRecord[];
}

export interface ChartDatum {
  label: string;
  value: number;
  tone?: string;
}

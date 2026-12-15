export type MaintenanceStatus = 'Pending' | 'Repairing' | 'Completed' | 'Cancelled';

export interface MaintenanceRecord {
  id: number;
  maintenanceNo?: string;
  equipmentId: number;
  equipmentName?: string | null;
  problemDescription: string;
  issue?: string;
  status: MaintenanceStatus;
  reportedAt: string;
  requestedAt?: string;
  fixedAt?: string | null;
  completedAt?: string | null;
  notes?: string | null;
  createdByUserId: number;
}

export interface CreateMaintenanceRecord {
  equipmentId: number;
  problemDescription: string;
  notes?: string | null;
}

export interface CompleteMaintenanceRecord {
  notes?: string | null;
}

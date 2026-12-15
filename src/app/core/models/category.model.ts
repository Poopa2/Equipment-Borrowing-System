import type { Equipment } from './equipment.model';

export interface Category {
  id: number;
  name: string;
  description?: string | null;
  icon?: string | null;
  isActive?: boolean;
  equipments?: Equipment[];
}

export interface CreateCategoryRequest {
  name: string;
  description?: string | null;
}

export type UpdateCategoryRequest = CreateCategoryRequest;

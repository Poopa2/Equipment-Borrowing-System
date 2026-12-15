import type { Role } from './role.model';

export type RoleName = Role['name'];

export interface User {
  id: number;
  fullName: string;
  email: string;
  studentCode?: string | null;
  phoneNumber?: string | null;
  department?: string | null;
  role: RoleName;
  avatarUrl?: string | null;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  studentCode?: string | null;
  phoneNumber?: string | null;
}

export interface AuthResponse {
  id: number;
  fullName: string;
  email: string;
  role: RoleName;
  token: string;
}

export interface UserInfoResponse {
  id: number;
  fullName: string;
  email: string;
  studentCode?: string | null;
  phoneNumber?: string | null;
  role: RoleName;
}

export interface AuthSession {
  user: User;
  accessToken: string;
}

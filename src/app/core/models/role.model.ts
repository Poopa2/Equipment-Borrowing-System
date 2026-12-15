export interface Role {
  id: number;
  name: 'User' | 'Admin';
  description?: string | null;
}

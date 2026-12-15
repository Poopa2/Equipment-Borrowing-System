export interface PaginationParams {
  pageIndex: number;
  pageSize: number;
  search?: string | null;
  sort?: string | null;
}

export interface ApiPagination<T> {
  pageIndex: number;
  pageSize: number;
  count: number;
  data: T[];
}

export interface PagedResult<T> {
  items: T[];
  pageIndex: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

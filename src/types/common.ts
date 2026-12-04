export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

export interface ItemsResponse<T> {
  items: T[];
}

export interface ApiError {
  detail: string;
  code: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
}

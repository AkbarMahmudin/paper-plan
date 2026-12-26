/** Standard error body returned by the NestJS API. */
export interface ApiError {
  success: boolean;
  message: string | string[];
  error?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  pagination?: ApiPagination;
}

export interface ApiPagination {
  page: number;
  limit: number;
  totalData: number;
  totalPage: number;
}

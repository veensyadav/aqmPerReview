/**
 * API Response Model
 * Standardized response format from backend
 */
export interface ApiResponse<T = any> {
  success: boolean;
  status: number;
  data?: T;
  message?: string;
  error?: string;
}

export interface ApiListResponse<T = any> extends ApiResponse<T[]> {}

export interface ApiErrorResponse {
  success: false;
  status: number;
  error: string;
}

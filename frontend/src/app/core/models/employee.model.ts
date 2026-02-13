/**
 * Employee Model
 * Represents employee data structure
 */
export interface Employee {
  id: number;
  name: string;
  email: string;
  department: string;
  created_at?: string;
  updated_at?: string;
}

export interface CreateEmployeeRequest {
  name: string;
  email: string;
  department: string;
}

export interface UpdateEmployeeRequest {
  name?: string;
  email?: string;
  department?: string;
}

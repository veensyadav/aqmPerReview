import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Employee, CreateEmployeeRequest, UpdateEmployeeRequest } from '../models/employee.model';
import { ApiResponse, ApiListResponse } from '../models/api.model';

/**
 * Employee Service
 * Handles all employee-related API calls and state management
 */
@Injectable({
  providedIn: 'root'
})
export class EmployeeService {
  private apiUrl = `${environment.apiUrl}/employees`;
  
  // State management
  private employeesSubject = new BehaviorSubject<Employee[]>([]);
  public employees$ = this.employeesSubject.asObservable();
  
  private selectedEmployeeSubject = new BehaviorSubject<Employee | null>(null);
  public selectedEmployee$ = this.selectedEmployeeSubject.asObservable();
  
  private loadingSubject = new BehaviorSubject<boolean>(false);
  public loading$ = this.loadingSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadEmployees();
  }

  /**
   * Get all employees
   */
  loadEmployees(): void {
    this.setLoading(true);
    this.http.get<ApiListResponse<Employee>>(this.apiUrl).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.employeesSubject.next(response.data);
        }
        this.setLoading(false);
      },
      error: (error) => {
        console.error('Error loading employees:', error);
        this.setLoading(false);
      }
    });
  }

  /**
   * Get all employees (Observable)
   */
  getAllEmployees(): Observable<ApiListResponse<Employee>> {
    return this.http.get<ApiListResponse<Employee>>(this.apiUrl);
  }

  /**
   * Get employee by ID
   */
  getEmployeeById(id: number): Observable<ApiResponse<Employee>> {
    return this.http.get<ApiResponse<Employee>>(`${this.apiUrl}/${id}`);
  }

  /**
   * Create new employee
   */
  createEmployee(employee: CreateEmployeeRequest): Observable<ApiResponse<Employee>> {
    return this.http.post<ApiResponse<Employee>>(this.apiUrl, employee);
  }

  /**
   * Update employee
   */
  updateEmployee(id: number, employee: UpdateEmployeeRequest): Observable<ApiResponse<Employee>> {
    return this.http.put<ApiResponse<Employee>>(`${this.apiUrl}/${id}`, employee);
  }

  /**
   * Delete employee
   */
  deleteEmployee(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`);
  }

  /**
   * Select employee for detail view
   */
  selectEmployee(employee: Employee): void {
    this.selectedEmployeeSubject.next(employee);
  }

  /**
   * Get selected employee
   */
  getSelectedEmployee(): Employee | null {
    return this.selectedEmployeeSubject.value;
  }

  /**
   * Get employees from current state
   */
  getEmployees(): Employee[] {
    return this.employeesSubject.value;
  }

  /**
   * Set loading state
   */
  private setLoading(loading: boolean): void {
    this.loadingSubject.next(loading);
  }
}

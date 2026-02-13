import { Component, OnInit } from '@angular/core';
import { Employee, CreateEmployeeRequest } from '../../../core/models/employee.model';
import { EmployeeService } from '../../../core/services/employee.service';
import { ValidationService } from '../../../core/services/validation.service';
import { AlertService } from '../../../core/services/alert.service';
import { LoggerService } from '../../../core/services/logger.service';

/**
 * Manage Employees Component
 * Handles employee CRUD operations
 */
@Component({
  selector: 'app-manage-employees',
  templateUrl: './manage-employees.component.html',
  styleUrls: ['./manage-employees.component.css']
})
export class ManageEmployeesComponent implements OnInit {
  employees: Employee[] = [];
  loading$ = this.employeeService.loading$;
  
  // Form state
  showForm = false;
  editingId: number | null = null;
  formData: CreateEmployeeRequest = {
    name: '',
    email: '',
    department: ''
  };

  constructor(
    public employeeService: EmployeeService,
    private validationService: ValidationService,
    private alertService: AlertService,
    private logger: LoggerService
  ) {}

  ngOnInit(): void {
    this.loadEmployees();
  }

  /**
   * Load employees
   */
  loadEmployees(): void {
    this.logger.info('Loading employees...');
    this.employeeService.employees$.subscribe((employees) => {
      this.employees = employees;
      this.logger.info(`Loaded ${employees.length} employees`);
    });
  }

  /**
   * Open create form
   */
  openCreateForm(): void {
    this.resetForm();
    this.showForm = true;
    this.editingId = null;
  }

  /**
   * Open edit form
   */
  openEditForm(employee: Employee): void {
    this.formData = {
      name: employee.name,
      email: employee.email,
      department: employee.department
    };
    this.showForm = true;
    this.editingId = employee.id;
  }

  /**
   * Close form
   */
  closeForm(): void {
    this.showForm = false;
    this.resetForm();
  }

  /**
   * Save employee (create or update)
   */
  saveEmployee(): void {
    // Validation
    if (!this.validationService.isRequired(this.formData.name)) {
      this.alertService.error('Name is required');
      return;
    }
    if (!this.validationService.isValidEmail(this.formData.email)) {
      this.alertService.error('Valid email is required');
      return;
    }
    if (!this.validationService.isRequired(this.formData.department)) {
      this.alertService.error('Department is required');
      return;
    }

    if (this.editingId) {
      this.updateEmployee();
    } else {
      this.createEmployee();
    }
  }

  /**
   * Create new employee
   */
  private createEmployee(): void {
    this.logger.info('Creating employee:', this.formData);
    this.employeeService.createEmployee(this.formData).subscribe({
      next: (response) => {
        if (response.success) {
          this.logger.info('Employee created successfully');
          this.alertService.success('Employee created successfully');
          this.employeeService.loadEmployees();
          this.closeForm();
        }
      },
      error: (error) => {
        this.logger.error('Error creating employee:', error);
        this.alertService.error('Error creating employee. Please try again.');
      }
    });
  }

  /**
   * Update employee
   */
  private updateEmployee(): void {
    if (!this.editingId) return;
    
    this.logger.info('Updating employee:', this.formData);
    this.employeeService.updateEmployee(this.editingId, this.formData).subscribe({
      next: (response) => {
        if (response.success) {
          this.logger.info('Employee updated successfully');
          this.alertService.success('Employee updated successfully');
          this.employeeService.loadEmployees();
          this.closeForm();
        }
      },
      error: (error) => {
        this.logger.error('Error updating employee:', error);
        this.alertService.error('Error updating employee. Please try again.');
      }
    });
  }

  /**
   * Delete employee
   */
  deleteEmployee(id: number, name: string): void {
    if (!this.alertService.confirm(`Are you sure you want to delete ${name}?`)) {
      return;
    }

    this.logger.info(`Deleting employee ${id}`);
    this.employeeService.deleteEmployee(id).subscribe({
      next: (response) => {
        if (response.success) {
          this.logger.info('Employee deleted successfully');
          this.alertService.success('Employee deleted successfully');
          this.employeeService.loadEmployees();
        }
      },
      error: (error) => {
        this.logger.error('Error deleting employee:', error);
        this.alertService.error('Error deleting employee. Please try again.');
      }
    });
  }

  /**
   * Reset form
   */
  private resetForm(): void {
    this.formData = {
      name: '',
      email: '',
      department: ''
    };
  }
}

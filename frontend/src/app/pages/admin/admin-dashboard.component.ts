import { Component, OnInit } from '@angular/core';
import { ApiService, Employee } from '../../services/api.service';

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css']
})
export class AdminDashboardComponent implements OnInit {
  activeTab: 'employees' | 'reviews' | 'assignments' = 'employees';
  employees: Employee[] = [];
  newEmployee: Partial<Employee> = {};
  editingEmployeeId: number | null = null;
  message: string = '';
  messageType: 'success' | 'error' = 'success';

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.loadEmployees();
  }

  loadEmployees(): void {
    this.apiService.getEmployees().subscribe({
      next: (data) => {
        this.employees = data;
      },
      error: (err) => {
        this.showMessage('Failed to load employees', 'error');
      }
    });
  }

  addEmployee(): void {
    if (!this.newEmployee.name || !this.newEmployee.email || !this.newEmployee.department) {
      this.showMessage('Please fill all fields', 'error');
      return;
    }

    this.apiService.createEmployee(this.newEmployee as Omit<Employee, 'id'>).subscribe({
      next: (employee) => {
        this.employees.push(employee);
        this.newEmployee = {};
        this.showMessage('Employee added successfully', 'success');
      },
      error: (err) => {
        this.showMessage('Failed to add employee', 'error');
      }
    });
  }

  updateEmployee(id: number): void {
    const employee = this.employees.find(e => e.id === id);
    if (!employee) return;

    this.apiService.updateEmployee(id, employee).subscribe({
      next: () => {
        this.editingEmployeeId = null;
        this.showMessage('Employee updated successfully', 'success');
      },
      error: (err) => {
        this.showMessage('Failed to update employee', 'error');
      }
    });
  }

  deleteEmployee(id: number): void {
    if (confirm('Are you sure you want to delete this employee?')) {
      this.apiService.deleteEmployee(id).subscribe({
        next: () => {
          this.employees = this.employees.filter(e => e.id !== id);
          this.showMessage('Employee deleted successfully', 'success');
        },
        error: (err) => {
          this.showMessage('Failed to delete employee', 'error');
        }
      });
    }
  }

  editEmployee(id: number): void {
    this.editingEmployeeId = this.editingEmployeeId === id ? null : id;
  }

  showMessage(msg: string, type: 'success' | 'error'): void {
    this.message = msg;
    this.messageType = type;
    setTimeout(() => {
      this.message = '';
    }, 3000);
  }
}

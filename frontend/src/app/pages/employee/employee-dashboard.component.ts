import { Component, Input, OnInit } from '@angular/core';
import { ApiService, Employee, PendingFeedback } from '../../services/api.service';

@Component({
  selector: 'app-employee-dashboard',
  templateUrl: './employee-dashboard.component.html',
  styleUrls: ['./employee-dashboard.component.css']
})
export class EmployeeDashboardComponent implements OnInit {
  @Input() employeeId!: number;
  currentEmployee: Employee | null = null;
  pendingFeedback: PendingFeedback[] = [];
  message: string = '';
  messageType: 'success' | 'error' = 'success';
  selectedFeedbackIndex: number | null = null;
  allEmployees: Employee[] = [];

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.loadCurrentEmployee();
    this.loadPendingFeedback();
    this.loadAllEmployees();
  }

  loadCurrentEmployee(): void {
    this.apiService.getEmployee(this.employeeId).subscribe({
      next: (employee) => {
        this.currentEmployee = employee;
      },
      error: (err) => {
        this.showMessage('Failed to load employee information', 'error');
      }
    });
  }

  loadPendingFeedback(): void {
    this.apiService.getPendingFeedback(this.employeeId).subscribe({
      next: (feedback) => {
        this.pendingFeedback = feedback;
      },
      error: (err) => {
        this.showMessage('Failed to load pending feedback', 'error');
      }
    });
  }

  loadAllEmployees(): void {
    this.apiService.getEmployees().subscribe({
      next: (employees) => {
        this.allEmployees = employees;
      },
      error: (err) => {
        // Non-critical error
      }
    });
  }

  selectFeedback(index: number): void {
    this.selectedFeedbackIndex = this.selectedFeedbackIndex === index ? null : index;
  }

  showMessage(msg: string, type: 'success' | 'error'): void {
    this.message = msg;
    this.messageType = type;
    setTimeout(() => {
      this.message = '';
    }, 3000);
  }
}

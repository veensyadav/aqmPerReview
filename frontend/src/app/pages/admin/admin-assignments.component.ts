import { Component, OnInit } from '@angular/core';
import { ApiService, PerformanceReview, Employee } from '../../services/api.service';

@Component({
  selector: 'app-admin-assignments',
  templateUrl: './admin-assignments.component.html',
  styleUrls: ['./admin-assignments.component.css']
})
export class AdminAssignmentsComponent implements OnInit {
  reviews: PerformanceReview[] = [];
  employees: Employee[] = [];
  selectedReviewId: number | null = null;
  selectedReviewerEmployeeId: number | null = null;
  message: string = '';
  messageType: 'success' | 'error' = 'success';

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.loadReviews();
    this.loadEmployees();
  }

  loadReviews(): void {
    this.apiService.getReviews().subscribe({
      next: (data) => {
        this.reviews = data;
      },
      error: (err) => {
        this.showMessage('Failed to load reviews', 'error');
      }
    });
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

  assignReviewer(): void {
    if (!this.selectedReviewId || !this.selectedReviewerEmployeeId) {
      this.showMessage('Please select both review and reviewer', 'error');
      return;
    }

    this.apiService.assignReviewer(this.selectedReviewId, this.selectedReviewerEmployeeId).subscribe({
      next: () => {
        this.showMessage('Reviewer assigned successfully', 'success');
        this.selectedReviewId = null;
        this.selectedReviewerEmployeeId = null;
        this.loadReviews();
      },
      error: (err) => {
        this.showMessage(err.error?.message || 'Failed to assign reviewer', 'error');
      }
    });
  }

  getSelectedReview(): PerformanceReview | undefined {
    return this.reviews.find(r => r.id === this.selectedReviewId);
  }

  getReviewedEmployeeName(employeeId: number): string {
    return this.employees.find(e => e.id === employeeId)?.name || 'Unknown';
  }

  getReviewerName(employeeId: number): string {
    return this.employees.find(e => e.id === employeeId)?.name || 'Unknown';
  }

  showMessage(msg: string, type: 'success' | 'error'): void {
    this.message = msg;
    this.messageType = type;
    setTimeout(() => {
      this.message = '';
    }, 3000);
  }
}

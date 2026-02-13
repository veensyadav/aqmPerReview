import { Component, OnInit } from '@angular/core';
import { ApiService, PerformanceReview, Employee } from '../../services/api.service';

@Component({
  selector: 'app-admin-reviews',
  templateUrl: './admin-reviews.component.html',
  styleUrls: ['./admin-reviews.component.css']
})
export class AdminReviewsComponent implements OnInit {
  reviews: PerformanceReview[] = [];
  employees: Employee[] = [];
  newReview: Partial<PerformanceReview> = {};
  editingReviewId: number | null = null;
  message: string = '';
  messageType: 'success' | 'error' = 'success';
  showForm = false;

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

  addReview(): void {
    if (!this.newReview.employeeId || !this.newReview.title || !this.newReview.dueDate) {
      this.showMessage('Please fill all fields', 'error');
      return;
    }

    this.apiService.createReview(this.newReview as any).subscribe({
      next: (review) => {
        this.reviews.push(review);
        this.newReview = {};
        this.showForm = false;
        this.showMessage('Review created successfully', 'success');
      },
      error: (err) => {
        this.showMessage('Failed to create review', 'error');
      }
    });
  }

  updateReview(id: number): void {
    const review = this.reviews.find(r => r.id === id);
    if (!review) return;

    this.apiService.updateReview(id, review).subscribe({
      next: () => {
        this.editingReviewId = null;
        this.showMessage('Review updated successfully', 'success');
      },
      error: (err) => {
        this.showMessage('Failed to update review', 'error');
      }
    });
  }

  editReview(id: number): void {
    this.editingReviewId = this.editingReviewId === id ? null : id;
  }

  getEmployeeName(employeeId: number): string {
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

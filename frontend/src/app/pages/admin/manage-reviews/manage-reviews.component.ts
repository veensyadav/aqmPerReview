import { Component, OnInit } from '@angular/core';
import { PerformanceReview, CreateReviewRequest } from '../../../core/models/review.model';
import { Employee } from '../../../core/models/employee.model';
import { ReviewService } from '../../../core/services/review.service';
import { EmployeeService } from '../../../core/services/employee.service';
import { ValidationService } from '../../../core/services/validation.service';
import { AlertService } from '../../../core/services/alert.service';
import { LoggerService } from '../../../core/services/logger.service';

/**
 * Manage Reviews Component
 * Handles performance review CRUD operations
 */
@Component({
  selector: 'app-manage-reviews',
  templateUrl: './manage-reviews.component.html',
  styleUrls: ['./manage-reviews.component.css']
})
export class ManageReviewsComponent implements OnInit {
  reviews: PerformanceReview[] = [];
  employees: Employee[] = [];
  loading$ = this.reviewService.loading$;

  showForm = false;
  editingId: number | null = null;
  formData: CreateReviewRequest = {
    employeeId: 0,
    title: '',
    dueDate: ''
  };

  constructor(
    public reviewService: ReviewService,
    public employeeService: EmployeeService,
    private validationService: ValidationService,
    private alertService: AlertService,
    private logger: LoggerService
  ) {}

  ngOnInit(): void {
    this.loadReviews();
    this.loadEmployees();
  }

  /**
   * Load reviews
   */
  loadReviews(): void {
    this.logger.info('Loading reviews...');
    this.reviewService.reviews$.subscribe((reviews) => {
      this.reviews = reviews;
      this.logger.info(`Loaded ${reviews.length} reviews`);
    });
  }

  /**
   * Load employees
   */
  loadEmployees(): void {
    this.employeeService.employees$.subscribe((employees) => {
      this.employees = employees;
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
  openEditForm(review: PerformanceReview): void {
    this.formData = {
      employeeId: review.employee_id,
      title: review.title,
      dueDate: review.due_date
    };
    this.showForm = true;
    this.editingId = review.id;
  }

  /**
   * Close form
   */
  closeForm(): void {
    this.showForm = false;
    this.resetForm();
  }

  /**
   * Save review
   */
  saveReview(): void {
    if (!this.formData.employeeId) {
      this.alertService.error('Please select an employee');
      return;
    }
    if (!this.validationService.isRequired(this.formData.title)) {
      this.alertService.error('Title is required');
      return;
    }
    if (!this.validationService.isValidDate(this.formData.dueDate)) {
      this.alertService.error('Valid due date (YYYY-MM-DD) is required');
      return;
    }

    if (this.editingId) {
      this.updateReview();
    } else {
      this.createReview();
    }
  }

  /**
   * Create review
   */
  private createReview(): void {
    this.logger.info('Creating review:', this.formData);
    this.reviewService.createReview(this.formData).subscribe({
      next: (response) => {
        if (response.success) {
          this.logger.info('Review created successfully');
          this.alertService.success('Review created successfully');
          this.reviewService.loadReviews();
          this.closeForm();
        }
      },
      error: (error) => {
        this.logger.error('Error creating review:', error);
        this.alertService.error('Error creating review. Please try again.');
      }
    });
  }

  /**
   * Update review
   */
  private updateReview(): void {
    if (!this.editingId) return;

    this.logger.info('Updating review:', this.formData);
    this.reviewService.updateReview(this.editingId, {
      title: this.formData.title,
      dueDate: this.formData.dueDate
    }).subscribe({
      next: (response) => {
        if (response.success) {
          this.logger.info('Review updated successfully');
          this.alertService.success('Review updated successfully');
          this.reviewService.loadReviews();
          this.closeForm();
        }
      },
      error: (error) => {
        this.logger.error('Error updating review:', error);
        this.alertService.error('Error updating review. Please try again.');
      }
    });
  }

  /**
   * Get employee name by ID
   */
  getEmployeeName(employeeId: number): string {
    const employee = this.employees.find(e => e.id === employeeId);
    return employee ? employee.name : 'Unknown';
  }

  /**
   * Get status badge class
   */
  getStatusClass(status: string): string {
    const statusClasses: { [key: string]: string } = {
      'draft': 'badge-secondary',
      'active': 'badge-primary',
      'completed': 'badge-success',
      'archived': 'badge-dark'
    };
    return statusClasses[status] || 'badge-secondary';
  }

  /**
   * Reset form
   */
  private resetForm(): void {
    this.formData = {
      employeeId: 0,
      title: '',
      dueDate: ''
    };
  }
}

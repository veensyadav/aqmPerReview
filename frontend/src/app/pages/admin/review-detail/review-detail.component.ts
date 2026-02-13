import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PerformanceReview, ReviewAssignment } from '../../../core/models/review.model';
import { Employee } from '../../../core/models/employee.model';
import { ReviewService } from '../../../core/services/review.service';
import { EmployeeService } from '../../../core/services/employee.service';
import { AlertService } from '../../../core/services/alert.service';
import { LoggerService } from '../../../core/services/logger.service';

/**
 * Review Detail Component
 * Displays detailed information about a performance review
 */
@Component({
  selector: 'app-review-detail',
  templateUrl: './review-detail.component.html',
  styleUrls: ['./review-detail.component.css']
})
export class ReviewDetailComponent implements OnInit {
  review: PerformanceReview | null = null;
  assignedReviewers: (ReviewAssignment & { reviewerName: string })[] = [];
  employee: Employee | null = null;
  loading = true;
  reviewId: number | null = null;
  showAssignForm = false;
  selectedReviewerId = 0;
  employees: Employee[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private reviewService: ReviewService,
    private employeeService: EmployeeService,
    private alertService: AlertService,
    private logger: LoggerService
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      if (params['id']) {
        this.reviewId = parseInt(params['id']);
        // Load employees first, then load review
        this.employeeService.employees$.subscribe((employees) => {
          this.employees = employees;
          this.loadReview();
        });
      } else {
        this.alertService.error('No review ID provided');
        this.router.navigate(['/admin/reviews']);
      }
    });
  }

  /**
   * Load review details
   */
  loadReview(): void {
    if (!this.reviewId) return;

    this.logger.info(`Loading review ${this.reviewId}...`);
    this.loading = true;

    this.reviewService.getReviewById(this.reviewId).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.review = response.data;
          // Load assigned reviewers if available
          if (this.review && this.review.assignments && this.review.assignments.length > 0) {
            this.assignedReviewers = this.review.assignments.map(assignment => ({
              ...assignment,
              reviewerName: this.getReviewerName(assignment.reviewer_employee_id || 0)
            }));
          } else {
            this.assignedReviewers = [];
          }
          this.logger.info('Review loaded successfully', response.data);
          this.loadEmployee();
        }
        this.loading = false;
      },
      error: (error) => {
        this.logger.error('Error loading review:', error);
        this.alertService.error('Failed to load review');
        this.loading = false;
      }
    });
  }

  /**
   * Load employee details
   */
  loadEmployee(): void {
    if (!this.review) return;

    this.employeeService.getEmployeeById(this.review.employee_id).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.employee = response.data;
        }
      },
      error: (error) => {
        this.logger.error('Error loading employee:', error);
      }
    });
  }

  /**
   * Open assign reviewer form
   */
  openAssignForm(): void {
    this.showAssignForm = true;
  }

  /**
   * Close assign reviewer form
   */
  closeAssignForm(): void {
    this.showAssignForm = false;
    this.selectedReviewerId = 0;
  }

  /**
   * Assign reviewer
   */
  assignReviewer(): void {
    if (!this.reviewId || !this.selectedReviewerId) {
      this.alertService.error('Please select a reviewer');
      return;
    }

    this.logger.info(`Assigning reviewer ${this.selectedReviewerId} to review ${this.reviewId}`);

    this.reviewService.assignReviewer(this.reviewId, this.selectedReviewerId).subscribe({
      next: (response) => {
        if (response.success) {
          this.alertService.success('Reviewer assigned successfully');
          this.closeAssignForm();
          // Add the new assignment to the list locally
          const newAssignment: ReviewAssignment & { reviewerName: string } = {
            id: 0,
            review_id: this.reviewId!,
            reviewer_employee_id: this.selectedReviewerId,
            reviewerName: this.getReviewerName(this.selectedReviewerId),
            feedback: undefined
          };
          this.assignedReviewers.push(newAssignment);
        }
      },
      error: (error) => {
        this.logger.error('Error assigning reviewer:', error);
        this.alertService.error('Failed to assign reviewer');
      }
    });
  }

  /**
   * Get reviewer name by ID
   */
  getReviewerName(employeeId: number): string {
    if (!employeeId || employeeId === 0) return 'Unknown';
    const employee = this.employees.find(e => e.id === employeeId);
    return employee ? employee.name : `Employee #${employeeId}`;
  }

  /**
   * Go back to reviews
   */
  goBack(): void {
    this.router.navigate(['/admin/reviews']);
  }
}

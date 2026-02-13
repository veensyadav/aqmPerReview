import { Component, OnInit } from '@angular/core';
import { PendingFeedback } from '../../../core/models/pending-feedback.model';
import { CreateFeedbackRequest } from '../../../core/models/review.model';
import { FeedbackService } from '../../../core/services/feedback.service';
import { ReviewService } from '../../../core/services/review.service';
import { ValidationService } from '../../../core/services/validation.service';
import { AlertService } from '../../../core/services/alert.service';
import { LoggerService } from '../../../core/services/logger.service';

/**
 * Submit Feedback Component
 * Allows employees to submit feedback for assigned reviews
 */
@Component({
  selector: 'app-submit-feedback',
  templateUrl: './submit-feedback.component.html',
  styleUrls: ['./submit-feedback.component.css']
})
export class SubmitFeedbackComponent implements OnInit {
  pendingFeedback: PendingFeedback[] = [];
  loading$ = this.feedbackService.loading$;

  selectedReviewId: number | null = null;
  submittingFeedback = false;

  formData: CreateFeedbackRequest = {
    reviewerEmployeeId: 0,
    content: '',
    rating: 0
  };

  // Hardcoded employee ID for demo (in real app, would come from auth service)
  currentEmployeeId = 2;

  constructor(
    public feedbackService: FeedbackService,
    private reviewService: ReviewService,
    private validationService: ValidationService,
    private alertService: AlertService,
    private logger: LoggerService
  ) {}

  ngOnInit(): void {
    this.loadPendingFeedback();
  }

  /**
   * Load pending feedback for current employee
   */
  loadPendingFeedback(): void {
    this.logger.info(`Loading pending feedback for employee ${this.currentEmployeeId}`);
    this.feedbackService.getPendingFeedback(this.currentEmployeeId).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          // Map backend snake_case fields to frontend camelCase model
          this.pendingFeedback = response.data.map((item: any) => ({
            assignmentId: item.assignment_id,
            reviewId: item.review_id,
            reviewTitle: item.review_title,
            reviewedEmployeeName: item.reviewed_employee_name,
            reviewedEmployeeId: item.reviewed_employee_id,
            dueDate: item.due_date,
            status: item.status,
            feedbackSubmitted: item.feedback_submitted,
            feedback: item.feedback ? {
              id: item.feedback.id,
              content: item.feedback.content,
              rating: item.feedback.rating,
              submitted_date: item.feedback.submitted_date
            } : undefined
          } as PendingFeedback));

          this.logger.info(`Loaded ${this.pendingFeedback.length} pending feedback items`);
        }
      },
      error: (error) => {
        this.logger.error('Error loading pending feedback:', error);
        this.alertService.error('Failed to load pending feedback');
      }
    });
  }

  /**
   * Select a feedback item to respond to
   */
  selectFeedback(feedback: PendingFeedback): void {
    this.selectedReviewId = feedback.reviewId;
    this.formData = {
      reviewerEmployeeId: this.currentEmployeeId,
      content: feedback.feedback?.content || '',
      rating: feedback.feedback?.rating || 0
    };
    this.logger.info(`Selected feedback for review ${feedback.reviewId}`);
  }

  /**
   * Close feedback form
   */
  closeFeedbackForm(): void {
    this.selectedReviewId = null;
    this.resetForm();
  }

  /**
   * Submit feedback
   */
  submitFeedback(): void {
    if (!this.selectedReviewId) {
      this.alertService.error('No review selected');
      return;
    }

    if (!this.validationService.isRequired(this.formData.content)) {
      this.alertService.error('Feedback content is required');
      return;
    }

    if (!this.validationService.isValidRating(this.formData.rating)) {
      this.alertService.error('Rating must be between 1 and 5');
      return;
    }

    this.submittingFeedback = true;
    this.logger.info('Submitting feedback:', this.formData);

    this.reviewService.submitFeedback(this.selectedReviewId, this.formData).subscribe({
      next: (response) => {
        if (response.success) {
          this.logger.info('Feedback submitted successfully');
          this.alertService.success('Feedback submitted successfully');
          this.loadPendingFeedback();
          this.closeFeedbackForm();
        }
        this.submittingFeedback = false;
      },
      error: (error) => {
        this.logger.error('Error submitting feedback:', error);
        this.alertService.error('Error submitting feedback. Please try again.');
        this.submittingFeedback = false;
      }
    });
  }

  /**
   * Get days until due date
   */
  getDaysUntilDue(dueDate: string): number {
    const today = new Date();
    const due = new Date(dueDate);
    const diff = Math.ceil((due.getTime() - today.getTime()) / (1000 * 3600 * 24));
    return diff;
  }

  /**
   * Get status color class
   */
  getStatusClass(feedback: PendingFeedback): string {
    const daysLeft = this.getDaysUntilDue(feedback.dueDate);
    if (daysLeft < 0) return 'status-overdue';
    if (daysLeft <= 3) return 'status-urgent';
    return 'status-ok';
  }

  /**
   * Reset form
   */
  private resetForm(): void {
    this.formData = {
      reviewerEmployeeId: this.currentEmployeeId,
      content: '',
      rating: 0
    };
  }
}

import { Component, Input, Output, EventEmitter } from '@angular/core';
import { ApiService, Feedback } from '../../services/api.service';

@Component({
  selector: 'app-employee-feedback-form',
  templateUrl: './employee-feedback-form.component.html',
  styleUrls: ['./employee-feedback-form.component.css']
})
export class EmployeeFeedbackFormComponent {
  @Input() reviewId!: number;
  @Input() reviewedEmployeeId!: number;
  @Input() reviewedEmployeeName!: string;
  @Input() currentEmployeeId!: number;
  @Input() existingFeedback?: Feedback;
  @Output() feedbackSubmitted = new EventEmitter<void>();

  feedbackContent: string = '';
  feedbackRating: number = 3;
  message: string = '';
  messageType: 'success' | 'error' = 'success';
  isSubmitting = false;

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    if (this.existingFeedback) {
      this.feedbackContent = this.existingFeedback.content;
      this.feedbackRating = this.existingFeedback.rating;
    }
  }

  submitFeedback(): void {
    if (!this.feedbackContent.trim()) {
      this.showMessage('Please enter feedback content', 'error');
      return;
    }

    this.isSubmitting = true;
    this.apiService.submitFeedback(
      this.reviewId,
      this.currentEmployeeId,
      this.feedbackContent,
      this.feedbackRating
    ).subscribe({
      next: () => {
        this.showMessage('Feedback submitted successfully!', 'success');
        this.isSubmitting = false;
        setTimeout(() => {
          this.feedbackSubmitted.emit();
        }, 1000);
      },
      error: (err) => {
        this.isSubmitting = false;
        this.showMessage('Failed to submit feedback', 'error');
      }
    });
  }

  showMessage(msg: string, type: 'success' | 'error'): void {
    this.message = msg;
    this.messageType = type;
    setTimeout(() => {
      this.message = '';
    }, 3000);
  }
}

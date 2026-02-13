import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  PerformanceReview,
  CreateReviewRequest,
  UpdateReviewRequest,
  ReviewAssignment,
  Feedback,
  CreateFeedbackRequest
} from '../models/review.model';
import { ApiResponse, ApiListResponse } from '../models/api.model';

/**
 * Review Service
 * Handles all performance review-related API calls
 */
@Injectable({
  providedIn: 'root'
})
export class ReviewService {
  private apiUrl = `${environment.apiUrl}/reviews`;

  // State management
  private reviewsSubject = new BehaviorSubject<PerformanceReview[]>([]);
  public reviews$ = this.reviewsSubject.asObservable();

  private selectedReviewSubject = new BehaviorSubject<PerformanceReview | null>(null);
  public selectedReview$ = this.selectedReviewSubject.asObservable();

  private loadingSubject = new BehaviorSubject<boolean>(false);
  public loading$ = this.loadingSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadReviews();
  }

  /**
   * Load all reviews from API
   */
  loadReviews(): void {
    this.setLoading(true);
    this.http.get<ApiListResponse<PerformanceReview>>(this.apiUrl).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.reviewsSubject.next(response.data);
        }
        this.setLoading(false);
      },
      error: (error) => {
        console.error('Error loading reviews:', error);
        this.setLoading(false);
      }
    });
  }

  /**
   * Get all reviews
   */
  getAllReviews(): Observable<ApiListResponse<PerformanceReview>> {
    return this.http.get<ApiListResponse<PerformanceReview>>(this.apiUrl);
  }

  /**
   * Get review by ID with assignments and feedback
   */
  getReviewById(id: number): Observable<ApiResponse<PerformanceReview>> {
    return this.http.get<ApiResponse<PerformanceReview>>(`${this.apiUrl}/${id}`);
  }

  /**
   * Create new review
   */
  createReview(request: CreateReviewRequest): Observable<ApiResponse<PerformanceReview>> {
    // Convert camelCase to snake_case for backend
    const payload = {
      employee_id: request.employeeId,
      title: request.title,
      due_date: request.dueDate
    };
    return this.http.post<ApiResponse<PerformanceReview>>(this.apiUrl, payload);
  }

  /**
   * Update review
   */
  updateReview(id: number, request: UpdateReviewRequest): Observable<ApiResponse<PerformanceReview>> {
    const payload = {
      title: request.title,
      due_date: request.dueDate,
      status: request.status
    };
    return this.http.put<ApiResponse<PerformanceReview>>(`${this.apiUrl}/${id}`, payload);
  }

  /**
   * Assign reviewer to review
   */
  assignReviewer(reviewId: number, reviewerEmployeeId: number): Observable<ApiResponse<ReviewAssignment>> {
    const payload = { reviewer_employee_id: reviewerEmployeeId };
    return this.http.post<ApiResponse<ReviewAssignment>>(
      `${this.apiUrl}/${reviewId}/assign`,
      payload
    );
  }

  /**
   * Submit feedback for a review
   */
  submitFeedback(
    reviewId: number,
    request: CreateFeedbackRequest
  ): Observable<ApiResponse<Feedback>> {
    const payload = {
      reviewerEmployeeId: request.reviewerEmployeeId,
      content: request.content,
      rating: request.rating
    };
    return this.http.post<ApiResponse<Feedback>>(
      `${this.apiUrl}/${reviewId}/feedback`,
      payload
    );
  }

  /**
   * Get all feedback for a review
   */
  getFeedbackForReview(reviewId: number): Observable<ApiListResponse<Feedback>> {
    return this.http.get<ApiListResponse<Feedback>>(
      `${this.apiUrl}/${reviewId}/feedback`
    );
  }

  /**
   * Select review for detail view
   */
  selectReview(review: PerformanceReview): void {
    this.selectedReviewSubject.next(review);
  }

  /**
   * Get selected review
   */
  getSelectedReview(): PerformanceReview | null {
    return this.selectedReviewSubject.value;
  }

  /**
   * Get reviews from current state
   */
  getReviews(): PerformanceReview[] {
    return this.reviewsSubject.value;
  }

  /**
   * Set loading state
   */
  private setLoading(loading: boolean): void {
    this.loadingSubject.next(loading);
  }
}

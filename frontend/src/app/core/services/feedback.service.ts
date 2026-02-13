import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PendingFeedback } from '../models/pending-feedback.model';
import { ApiResponse, ApiListResponse } from '../models/api.model';

/**
 * Feedback Service
 * Handles pending feedback and feedback-related operations
 */
@Injectable({
  providedIn: 'root'
})
export class FeedbackService {
  private apiUrl = `${environment.apiUrl}/employees`;

  // State management
  private pendingFeedbackSubject = new BehaviorSubject<PendingFeedback[]>([]);
  public pendingFeedback$ = this.pendingFeedbackSubject.asObservable();

  private loadingSubject = new BehaviorSubject<boolean>(false);
  public loading$ = this.loadingSubject.asObservable();

  constructor(private http: HttpClient) {}

  /**
   * Get pending feedback for an employee
   */
  getPendingFeedback(employeeId: number): Observable<ApiListResponse<PendingFeedback>> {
    return this.http.get<ApiListResponse<PendingFeedback>>(
      `${this.apiUrl}/${employeeId}/pending-feedback`
    );
  }

  /**
   * Load pending feedback and update state
   */
  loadPendingFeedback(employeeId: number): void {
    this.setLoading(true);
    this.getPendingFeedback(employeeId).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.pendingFeedbackSubject.next(response.data);
        }
        this.setLoading(false);
      },
      error: (error) => {
        console.error('Error loading pending feedback:', error);
        this.setLoading(false);
      }
    });
  }

  /**
   * Get pending feedback from current state
   */
  getPendingFeedbackList(): PendingFeedback[] {
    return this.pendingFeedbackSubject.value;
  }

  /**
   * Update pending feedback count after submission
   */
  refreshPendingFeedback(employeeId: number): void {
    this.loadPendingFeedback(employeeId);
  }

  /**
   * Set loading state
   */
  private setLoading(loading: boolean): void {
    this.loadingSubject.next(loading);
  }
}

/**
 * Performance Review Model
 * Represents performance review data structure
 */
export interface PerformanceReview {
  id: number;
  employee_id: number;
  employeeName?: string;
  title: string;
  due_date: string;
  status: ReviewStatus;
  created_date: string;
  created_at?: string;
  updated_at?: string;
  assignments?: ReviewAssignment[];
}

export interface CreateReviewRequest {
  employeeId: number;
  title: string;
  dueDate: string;
}

export interface UpdateReviewRequest {
  title?: string;
  dueDate?: string;
  status?: ReviewStatus;
}

export type ReviewStatus = 'draft' | 'active' | 'completed' | 'archived';

export interface ReviewAssignment {
  id: number;
  review_id: number;
  reviewer_employee_id: number;
  reviewerName?: string;
  feedback?: Feedback;
}

export interface Feedback {
  id: number;
  review_id: number;
  reviewer_employee_id: number;
  content: string;
  rating: number;
  submitted_date: string;
  created_at?: string;
  updated_at?: string;
}

export interface CreateFeedbackRequest {
  reviewerEmployeeId: number;
  content: string;
  rating: number;
}

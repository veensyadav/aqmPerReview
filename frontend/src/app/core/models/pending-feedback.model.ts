/**
 * Pending Feedback Model
 * Represents pending feedback assignments for employees
 */
export interface PendingFeedback {
  assignmentId: number;
  reviewId: number;
  reviewTitle: string;
  reviewedEmployeeName: string;
  reviewedEmployeeId: number;
  dueDate: string;
  status: string;
  feedbackSubmitted: boolean;
  feedback?: {
    id: number;
    content: string;
    rating: number;
    submitted_date: string;
  };
}

export interface PendingFeedbackResponse {
  assignmentId: number;
  reviewId: number;
  reviewTitle: string;
  reviewedEmployeeName: string;
  reviewedEmployeeId: number;
  dueDate: string;
  status: string;
  feedbackSubmitted: boolean;
  feedback: any;
}

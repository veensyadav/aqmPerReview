import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

const API_URL = 'http://localhost:3000/api';

export interface Employee {
  id: number;
  name: string;
  email: string;
  department: string;
}

export interface PerformanceReview {
  id: number;
  employeeId: number;
  employeeName?: string;
  title: string;
  dueDate: string;
  status: string;
  createdDate: string;
  assignments?: ReviewAssignment[];
}

export interface ReviewAssignment {
  id: number;
  reviewId: number;
  reviewerEmployeeId: number;
  reviewerName: string;
  feedback?: Feedback;
}

export interface Feedback {
  id: number;
  reviewId: number;
  reviewerEmployeeId: number;
  reviewerName?: string;
  content: string;
  rating: number;
  submittedDate: string;
}

export interface PendingFeedback {
  assignmentId: number;
  reviewId: number;
  reviewTitle: string;
  reviewedEmployeeName: string;
  reviewedEmployeeId: number;
  dueDate: string;
  status: string;
  feedbackSubmitted: boolean;
  feedback?: Feedback;
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  constructor(private http: HttpClient) { }

  // Employee endpoints
  getEmployees(): Observable<Employee[]> {
    return this.http.get<Employee[]>(`${API_URL}/employees`);
  }

  getEmployee(id: number): Observable<Employee> {
    return this.http.get<Employee>(`${API_URL}/employees/${id}`);
  }

  createEmployee(employee: Omit<Employee, 'id'>): Observable<Employee> {
    return this.http.post<Employee>(`${API_URL}/employees`, employee);
  }

  updateEmployee(id: number, employee: Partial<Employee>): Observable<Employee> {
    return this.http.put<Employee>(`${API_URL}/employees/${id}`, employee);
  }

  deleteEmployee(id: number): Observable<Employee> {
    return this.http.delete<Employee>(`${API_URL}/employees/${id}`);
  }

  // Performance Review endpoints
  getReviews(): Observable<PerformanceReview[]> {
    return this.http.get<PerformanceReview[]>(`${API_URL}/reviews`);
  }

  getReview(id: number): Observable<PerformanceReview> {
    return this.http.get<PerformanceReview>(`${API_URL}/reviews/${id}`);
  }

  createReview(review: Omit<PerformanceReview, 'id' | 'createdDate' | 'employeeName'>): Observable<PerformanceReview> {
    return this.http.post<PerformanceReview>(`${API_URL}/reviews`, review);
  }

  updateReview(id: number, review: Partial<PerformanceReview>): Observable<PerformanceReview> {
    return this.http.put<PerformanceReview>(`${API_URL}/reviews/${id}`, review);
  }

  // Review Assignment endpoints
  assignReviewer(reviewId: number, reviewerEmployeeId: number): Observable<ReviewAssignment> {
    return this.http.post<ReviewAssignment>(
      `${API_URL}/reviews/${reviewId}/assign`,
      { reviewerEmployeeId }
    );
  }

  getPendingFeedback(employeeId: number): Observable<PendingFeedback[]> {
    return this.http.get<PendingFeedback[]>(
      `${API_URL}/employees/${employeeId}/pending-feedback`
    );
  }

  // Feedback endpoints
  submitFeedback(reviewId: number, reviewerEmployeeId: number, content: string, rating: number): Observable<Feedback> {
    return this.http.post<Feedback>(
      `${API_URL}/reviews/${reviewId}/feedback`,
      { reviewerEmployeeId, content, rating }
    );
  }

  getReviewFeedback(reviewId: number): Observable<Feedback[]> {
    return this.http.get<Feedback[]>(`${API_URL}/reviews/${reviewId}/feedback`);
  }

  getHealth(): Observable<any> {
    return this.http.get(`${API_URL}/health`);
  }
}

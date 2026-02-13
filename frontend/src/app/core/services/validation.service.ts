import { Injectable } from '@angular/core';

/**
 * Validation Service
 * Provides common validation functions
 */
@Injectable({
  providedIn: 'root'
})
export class ValidationService {
  /**
   * Validate email format
   */
  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Validate date format (YYYY-MM-DD)
   */
  isValidDate(dateString: string): boolean {
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(dateString)) {
      return false;
    }
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date.getTime());
  }

  /**
   * Validate rating (1-5)
   */
  isValidRating(rating: number): boolean {
    return rating >= 1 && rating <= 5 && Number.isInteger(rating);
  }

  /**
   * Validate required field
   */
  isRequired(value: string | null | undefined): boolean {
    return value !== null && value !== undefined && value.toString().trim().length > 0;
  }

  /**
   * Get error message for validation failure
   */
  getErrorMessage(field: string, rule: string): string {
    const messages: { [key: string]: string } = {
      'email.invalid': 'Please enter a valid email address',
      'date.invalid': 'Please enter a valid date (YYYY-MM-DD)',
      'rating.invalid': 'Rating must be between 1 and 5',
      'required': `${field} is required`,
      'minlength': `${field} is too short`,
      'maxlength': `${field} is too long`
    };
    return messages[`${field}.${rule}`] || messages[rule] || 'Invalid value';
  }
}

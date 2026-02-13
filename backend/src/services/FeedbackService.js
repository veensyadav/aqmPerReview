const FeedbackModel = require('../models/PendingFeedbackModel');
const PerformanceReviewModel = require('../models/PerformanceReviewModel');
const ReviewAssignmentModel = require('../models/FeedbackModel');
const EmployeeModel = require('../models/EmployeeModel');

class FeedbackService {
  /**
   * Submit feedback
   */
  static async submitFeedback(reviewId, reviewerEmployeeId, content, rating) {
    try {
      // Validation
      if (!reviewId || !reviewerEmployeeId || !content || rating === undefined) {
        return { 
          success: false, 
          error: 'Review ID, reviewer ID, content, and rating are required' 
        };
      }
      
      // Validate rating
      if (typeof rating !== 'number' || rating < 1 || rating > 5) {
        return { 
          success: false, 
          error: 'Rating must be a number between 1 and 5' 
        };
      }
      
      // Check if review exists
      const review = await PerformanceReviewModel.getById(reviewId);
      if (!review) {
        return { 
          success: false, 
          error: 'Review not found', 
          code: 'NOT_FOUND' 
        };
      }
      
      // Check if reviewer is assigned
      const isAssigned = await ReviewAssignmentModel.exists(reviewId, reviewerEmployeeId);
      if (!isAssigned) {
        return { 
          success: false, 
          error: 'Reviewer is not assigned to this review' 
        };
      }
      
      // Check if feedback already exists
      const existingFeedback = await FeedbackModel.getByReviewAndReviewer(reviewId, reviewerEmployeeId);
      
      let feedback;
      if (existingFeedback) {
        // Update existing feedback
        feedback = await FeedbackModel.update(reviewId, reviewerEmployeeId, content, rating);
      } else {
        // Create new feedback
        feedback = await FeedbackModel.create(reviewId, reviewerEmployeeId, content, rating);
      }
      
      return { success: true, data: feedback };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Get all feedback for a review
   */
  static async getReviewFeedback(reviewId) {
    try {
      if (!reviewId) {
        return { success: false, error: 'Review ID is required' };
      }
      
      // Check if review exists
      const review = await PerformanceReviewModel.getById(reviewId);
      if (!review) {
        return { 
          success: false, 
          error: 'Review not found', 
          code: 'NOT_FOUND' 
        };
      }
      
      const feedback = await FeedbackModel.getByReviewId(reviewId);
      return { success: true, data: feedback };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Get pending feedback for employee
   */
  static async getPendingFeedback(employeeId) {
    try {
      if (!employeeId) {
        return { success: false, error: 'Employee ID is required' };
      }
      
      // Check if employee exists
      const employee = await EmployeeModel.getById(employeeId);
      if (!employee) {
        return { 
          success: false, 
          error: 'Employee not found', 
          code: 'NOT_FOUND' 
        };
      }
      
      const pending = await FeedbackModel.getPendingForEmployee(employeeId);
      return { success: true, data: pending };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}

module.exports = FeedbackService;

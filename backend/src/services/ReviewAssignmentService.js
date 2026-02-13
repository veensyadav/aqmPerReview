const ReviewAssignmentModel = require('../models/FeedbackModel');
const PerformanceReviewModel = require('../models/PerformanceReviewModel');
const EmployeeModel = require('../models/EmployeeModel');

class ReviewAssignmentService {
  /**
   * Assign reviewer to review
   */
  static async assignReviewer(reviewId, reviewerEmployeeId) {
    try {
      // Validation
      if (!reviewId || !reviewerEmployeeId) {
        return { 
          success: false, 
          error: 'Review ID and reviewer employee ID are required' 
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
      
      // Check if reviewer exists
      const reviewer = await EmployeeModel.getById(reviewerEmployeeId);
      if (!reviewer) {
        return { 
          success: false, 
          error: 'Reviewer not found', 
          code: 'NOT_FOUND' 
        };
      }
      
      // Check if already assigned
      const exists = await ReviewAssignmentModel.exists(reviewId, reviewerEmployeeId);
      if (exists) {
        return { 
          success: false, 
          error: 'Reviewer is already assigned to this review' 
        };
      }
      
      const assignment = await ReviewAssignmentModel.create(reviewId, reviewerEmployeeId);
      return { success: true, data: assignment };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}

module.exports = ReviewAssignmentService;

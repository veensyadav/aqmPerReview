const FeedbackService = require('../services/FeedbackService');
const ReviewAssignmentService = require('../services/ReviewAssignmentService');
const { sendResponse, sendError } = require('../utils/responseHandler');

class FeedbackController {
  /**
   * Get all feedback for a review
   * GET /api/reviews/:reviewId/feedback
   */
  static async getReviewFeedback(req, res) {
    try {
      const { reviewId } = req.params;
      
      const result = await FeedbackService.getReviewFeedback(reviewId);
      
      if (!result.success) {
        const statusCode = result.code === 'NOT_FOUND' ? 404 : 400;
        return sendError(res, statusCode, result.error);
      }
      
      return sendResponse(res, 200, result.data, 'Feedback retrieved successfully');
    } catch (error) {
      return sendError(res, 500, error.message);
    }
  }

  /**
   * Submit feedback for a review
   * POST /api/reviews/:reviewId/feedback
   */
  static async submitFeedback(req, res) {
    try {
      const { reviewId } = req.params;
      const { reviewerEmployeeId, content, rating } = req.body;
      
      const result = await FeedbackService.submitFeedback(reviewId, reviewerEmployeeId, content, rating);
      
      if (!result.success) {
        const statusCode = result.code === 'NOT_FOUND' ? 404 : 400;
        return sendError(res, statusCode, result.error);
      }
      
      return sendResponse(res, 201, result.data, 'Feedback submitted successfully');
    } catch (error) {
      return sendError(res, 500, error.message);
    }
  }
}

class ReviewAssignmentController {
  /**
   * Assign reviewer to review
   * POST /api/reviews/:reviewId/assign
   */
  static async assignReviewer(req, res) {
    try {
      const { reviewId } = req.params;
      const { reviewer_employee_id } = req.body;
      
      const result = await ReviewAssignmentService.assignReviewer(reviewId, reviewer_employee_id);
      
      if (!result.success) {
        const statusCode = result.code === 'NOT_FOUND' ? 404 : 400;
        return sendError(res, statusCode, result.error);
      }
      
      return sendResponse(res, 201, result.data, 'Reviewer assigned successfully');
    } catch (error) {
      return sendError(res, 500, error.message);
    }
  }
}

module.exports = FeedbackController;
module.exports.ReviewAssignmentController = ReviewAssignmentController;

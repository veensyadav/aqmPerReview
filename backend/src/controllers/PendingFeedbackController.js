const FeedbackService = require('../services/FeedbackService');
const { sendResponse, sendError } = require('../utils/responseHandler');

class FeedbackController {
  /**
   * Submit feedback
   * POST /api/reviews/:reviewId/feedback
   */
  static async submitFeedback(req, res) {
    try {
      const { reviewId } = req.params;
      const { reviewer_employee_id, content, rating } = req.body;
      
      const result = await FeedbackService.submitFeedback(
        reviewId,
        reviewer_employee_id,
        content,
        rating
      );
      
      if (!result.success) {
        const statusCode = result.code === 'NOT_FOUND' ? 404 : 400;
        return sendError(res, statusCode, result.error);
      }
      
      return sendResponse(res, 201, result.data, 'Feedback submitted successfully');
    } catch (error) {
      return sendError(res, 500, error.message);
    }
  }

  /**
   * Get feedback for a review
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
   * Get pending feedback for employee
   * GET /api/employees/:employeeId/pending-feedback
   */
  static async getPendingFeedback(req, res) {
    try {
      const { employeeId } = req.params;
      const result = await FeedbackService.getPendingFeedback(employeeId);
      
      if (!result.success) {
        const statusCode = result.code === 'NOT_FOUND' ? 404 : 400;
        return sendError(res, statusCode, result.error);
      }
      
      return sendResponse(res, 200, result.data, 'Pending feedback retrieved successfully');
    } catch (error) {
      return sendError(res, 500, error.message);
    }
  }
}

module.exports = FeedbackController;

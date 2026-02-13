const PerformanceReviewService = require('../services/PerformanceReviewService');
const { sendResponse, sendError } = require('../utils/responseHandler');

class PerformanceReviewController {
  /**
   * Get all reviews
   * GET /api/reviews
   */
  static async getAll(req, res) {
    try {
      const result = await PerformanceReviewService.getAllReviews();
      
      if (result.success) {
        return sendResponse(res, 200, result.data, 'Reviews retrieved successfully');
      }
      
      return sendError(res, 500, result.error);
    } catch (error) {
      return sendError(res, 500, error.message);
    }
  }

  /**
   * Get review by ID
   * GET /api/reviews/:id
   */
  static async getById(req, res) {
    try {
      const { id } = req.params;
      const result = await PerformanceReviewService.getReviewById(id);
      
      if (!result.success) {
        const statusCode = result.code === 'NOT_FOUND' ? 404 : 400;
        return sendError(res, statusCode, result.error);
      }
      
      return sendResponse(res, 200, result.data);
    } catch (error) {
      return sendError(res, 500, error.message);
    }
  }

  /**
   * Create review
   * POST /api/reviews
   */
  static async create(req, res) {
    try {
      const { employee_id, title, due_date } = req.body;
      const result = await PerformanceReviewService.createReview(employee_id, title, due_date);
      
      if (!result.success) {
        const statusCode = result.code === 'NOT_FOUND' ? 404 : 400;
        return sendError(res, statusCode, result.error);
      }
      
      return sendResponse(res, 201, result.data, 'Review created successfully');
    } catch (error) {
      return sendError(res, 500, error.message);
    }
  }

  /**
   * Update review
   * PUT /api/reviews/:id
   */
  static async update(req, res) {
    try {
      const { id } = req.params;
      const { title, due_date, status } = req.body;
      const result = await PerformanceReviewService.updateReview(id, title, due_date, status);
      
      if (!result.success) {
        const statusCode = result.code === 'NOT_FOUND' ? 404 : 400;
        return sendError(res, statusCode, result.error);
      }
      
      return sendResponse(res, 200, result.data, 'Review updated successfully');
    } catch (error) {
      return sendError(res, 500, error.message);
    }
  }
}

module.exports = PerformanceReviewController;

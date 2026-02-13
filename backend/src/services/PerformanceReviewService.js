const PerformanceReviewModel = require('../models/PerformanceReviewModel');
const EmployeeModel = require('../models/EmployeeModel');

class PerformanceReviewService {
  /**
   * Get all reviews
   */
  static async getAllReviews() {
    try {
      const reviews = await PerformanceReviewModel.getAll();
      return { success: true, data: reviews };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Get review by ID
   */
  static async getReviewById(id) {
    try {
      if (!id) {
        return { success: false, error: 'Review ID is required' };
      }
      
      const review = await PerformanceReviewModel.getById(id);
      
      if (!review) {
        return { success: false, error: 'Review not found', code: 'NOT_FOUND' };
      }
      
      return { success: true, data: review };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Create review
   */
  static async createReview(employeeId, title, dueDate) {
    try {
      // Validation
      if (!employeeId || !title || !dueDate) {
        return { 
          success: false, 
          error: 'Employee ID, title, and due date are required' 
        };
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
      
      // Validate date format
      if (!this.isValidDate(dueDate)) {
        return { success: false, error: 'Invalid date format (use YYYY-MM-DD)' };
      }
      
      const review = await PerformanceReviewModel.create(employeeId, title, dueDate);
      return { success: true, data: review };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Update review
   */
  static async updateReview(id, title, dueDate, status) {
    try {
      if (!id) {
        return { success: false, error: 'Review ID is required' };
      }
      
      // Check if review exists
      const existing = await PerformanceReviewModel.getById(id);
      if (!existing) {
        return { success: false, error: 'Review not found', code: 'NOT_FOUND' };
      }
      
      // Validate status
      if (status && !['active', 'completed'].includes(status)) {
        return { success: false, error: 'Status must be active or completed' };
      }
      
      const review = await PerformanceReviewModel.update(
        id,
        title || existing.title,
        dueDate || existing.due_date,
        status || existing.status
      );
      
      return { success: true, data: review };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Validate date format
   */
  static isValidDate(dateString) {
    const re = /^\d{4}-\d{2}-\d{2}$/;
    if (!re.test(dateString)) return false;
    
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date);
  }
}

module.exports = PerformanceReviewService;

const { pool } = require('../config/database');

class ReviewAssignmentModel {
  /**
   * Assign reviewer to review
   */
  static async create(reviewId, reviewerEmployeeId) {
    const connection = await pool.getConnection();
    try {
      const [result] = await connection.execute(
        'INSERT INTO review_assignments (review_id, reviewer_employee_id) VALUES (?, ?)',
        [reviewId, reviewerEmployeeId]
      );
      
      const reviewer = await connection.execute(
        'SELECT name FROM employees WHERE id = ?',
        [reviewerEmployeeId]
      );
      
      return {
        id: result.insertId,
        review_id: reviewId,
        reviewer_employee_id: reviewerEmployeeId,
        reviewer_name: reviewer[0][0]?.name
      };
    } finally {
      connection.release();
    }
  }

  /**
   * Get assignments for a review
   */
  static async getByReviewId(reviewId) {
    const connection = await pool.getConnection();
    try {
      const [rows] = await connection.execute(`
        SELECT ra.id, ra.review_id, ra.reviewer_employee_id, e.name as reviewer_name
        FROM review_assignments ra
        JOIN employees e ON ra.reviewer_employee_id = e.id
        WHERE ra.review_id = ?
      `, [reviewId]);
      return rows;
    } finally {
      connection.release();
    }
  }

  /**
   * Check if assignment exists
   */
  static async exists(reviewId, reviewerEmployeeId) {
    const connection = await pool.getConnection();
    try {
      const [rows] = await connection.execute(
        'SELECT id FROM review_assignments WHERE review_id = ? AND reviewer_employee_id = ?',
        [reviewId, reviewerEmployeeId]
      );
      return rows.length > 0;
    } finally {
      connection.release();
    }
  }
}

module.exports = ReviewAssignmentModel;

const { pool } = require('../config/database');

class FeedbackModel {
  /**
   * Submit feedback
   */
  static async create(reviewId, reviewerEmployeeId, content, rating) {
    const connection = await pool.getConnection();
    try {
      const [result] = await connection.execute(
        'INSERT INTO feedbacks (review_id, reviewer_employee_id, content, rating) VALUES (?, ?, ?, ?)',
        [reviewId, reviewerEmployeeId, content, rating]
      );
      
      return {
        id: result.insertId,
        review_id: reviewId,
        reviewer_employee_id: reviewerEmployeeId,
        content,
        rating,
        submitted_date: new Date().toISOString().split('T')[0]
      };
    } finally {
      connection.release();
    }
  }

  /**
   * Update feedback
   */
  static async update(reviewId, reviewerEmployeeId, content, rating) {
    const connection = await pool.getConnection();
    try {
      await connection.execute(
        'UPDATE feedbacks SET content = ?, rating = ? WHERE review_id = ? AND reviewer_employee_id = ?',
        [content, rating, reviewId, reviewerEmployeeId]
      );
      
      return this.getByReviewAndReviewer(reviewId, reviewerEmployeeId);
    } finally {
      connection.release();
    }
  }

  /**
   * Get feedback by review and reviewer
   */
  static async getByReviewAndReviewer(reviewId, reviewerEmployeeId) {
    const connection = await pool.getConnection();
    try {
      const [rows] = await connection.execute(
        `SELECT id, review_id, reviewer_employee_id, content, rating, 
                DATE_FORMAT(submitted_date, '%Y-%m-%d') as submitted_date
         FROM feedbacks 
         WHERE review_id = ? AND reviewer_employee_id = ?`,
        [reviewId, reviewerEmployeeId]
      );
      return rows[0];
    } finally {
      connection.release();
    }
  }

  /**
   * Get all feedback for a review
   */
  static async getByReviewId(reviewId) {
    const connection = await pool.getConnection();
    try {
      const [rows] = await connection.execute(`
        SELECT f.id, f.review_id, f.reviewer_employee_id, e.name as reviewer_name,
               f.content, f.rating, DATE_FORMAT(f.submitted_date, '%Y-%m-%d') as submitted_date
        FROM feedbacks f
        JOIN employees e ON f.reviewer_employee_id = e.id
        WHERE f.review_id = ?
        ORDER BY f.submitted_date DESC
      `, [reviewId]);
      return rows;
    } finally {
      connection.release();
    }
  }

  /**
   * Check if feedback exists
   */
  static async exists(reviewId, reviewerEmployeeId) {
    const connection = await pool.getConnection();
    try {
      const [rows] = await connection.execute(
        'SELECT id FROM feedbacks WHERE review_id = ? AND reviewer_employee_id = ?',
        [reviewId, reviewerEmployeeId]
      );
      return rows.length > 0;
    } finally {
      connection.release();
    }
  }

  /**
   * Get pending feedback for an employee
   */
  static async getPendingForEmployee(employeeId) {
    const connection = await pool.getConnection();
    try {
      const [rows] = await connection.execute(`
        SELECT 
          ra.id as assignment_id,
          pr.id as review_id,
          pr.title as review_title,
          e.id as reviewed_employee_id,
          e.name as reviewed_employee_name,
          DATE_FORMAT(pr.due_date, '%Y-%m-%d') as due_date,
          pr.status,
          f.id as feedback_id,
          f.content as feedback_content,
          f.rating,
          DATE_FORMAT(f.submitted_date, '%Y-%m-%d') as feedback_submitted_date
        FROM review_assignments ra
        JOIN performance_reviews pr ON ra.review_id = pr.id
        JOIN employees e ON pr.employee_id = e.id
        LEFT JOIN feedbacks f ON pr.id = f.review_id 
          AND ra.reviewer_employee_id = f.reviewer_employee_id
        WHERE ra.reviewer_employee_id = ?
        ORDER BY pr.due_date ASC
      `, [employeeId]);
      
      // Format response
      return rows.map(row => ({
        assignment_id: row.assignment_id,
        review_id: row.review_id,
        review_title: row.review_title,
        reviewed_employee_id: row.reviewed_employee_id,
        reviewed_employee_name: row.reviewed_employee_name,
        due_date: row.due_date,
        status: row.status,
        feedback_submitted: !!row.feedback_id,
        feedback: row.feedback_id ? {
          id: row.feedback_id,
          content: row.feedback_content,
          rating: row.rating,
          submitted_date: row.feedback_submitted_date
        } : null
      }));
    } finally {
      connection.release();
    }
  }
}

module.exports = FeedbackModel;

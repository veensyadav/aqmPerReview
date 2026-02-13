const { pool } = require('../config/database');

class PerformanceReviewModel {
  /**
   * Get all reviews
   */
  static async getAll() {
    const connection = await pool.getConnection();
    try {
      const [rows] = await connection.execute(`
        SELECT pr.id, pr.employee_id, e.name as employee_name, pr.title, 
               pr.due_date, pr.status, pr.created_date, pr.updated_at
        FROM performance_reviews pr
        JOIN employees e ON pr.employee_id = e.id
        ORDER BY pr.created_date DESC
      `);
      return rows;
    } finally {
      connection.release();
    }
  }

  /**
   * Get review by ID with assignments
   */
  static async getById(id) {
    const connection = await pool.getConnection();
    try {
      const [reviews] = await connection.execute(`
        SELECT pr.id, pr.employee_id, e.name as employee_name, pr.title, 
               pr.due_date, pr.status, pr.created_date, pr.updated_at
        FROM performance_reviews pr
        JOIN employees e ON pr.employee_id = e.id
        WHERE pr.id = ?
      `, [id]);
      
      if (!reviews.length) return null;
      
      // Get assignments for this review
      const [assignments] = await connection.execute(`
        SELECT ra.id, ra.review_id, ra.reviewer_employee_id, 
               e.name as reviewer_name, f.id as feedback_id
        FROM review_assignments ra
        JOIN employees e ON ra.reviewer_employee_id = e.id
        LEFT JOIN feedbacks f ON ra.review_id = f.review_id 
          AND ra.reviewer_employee_id = f.reviewer_employee_id
        WHERE ra.review_id = ?
      `, [id]);
      
      return {
        ...reviews[0],
        assignments: assignments
      };
    } finally {
      connection.release();
    }
  }

  /**
   * Create new review
   */
  static async create(employeeId, title, dueDate) {
    const connection = await pool.getConnection();
    try {
      const [result] = await connection.execute(
        'INSERT INTO performance_reviews (employee_id, title, due_date, status) VALUES (?, ?, ?, ?)',
        [employeeId, title, dueDate, 'active']
      );
      
      const employee = await connection.execute(
        'SELECT name FROM employees WHERE id = ?',
        [employeeId]
      );
      
      return {
        id: result.insertId,
        employee_id: employeeId,
        employee_name: employee[0][0]?.name,
        title,
        due_date: dueDate,
        status: 'active'
      };
    } finally {
      connection.release();
    }
  }

  /**
   * Update review
   */
  static async update(id, title, dueDate, status) {
    const connection = await pool.getConnection();
    try {
      await connection.execute(
        'UPDATE performance_reviews SET title = ?, due_date = ?, status = ? WHERE id = ?',
        [title, dueDate, status, id]
      );
      return this.getById(id);
    } finally {
      connection.release();
    }
  }
}

module.exports = PerformanceReviewModel;

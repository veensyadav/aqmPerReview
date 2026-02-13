const { pool } = require('../config/database');

class EmployeeModel {
  /**
   * Get all employees
   */
  static async getAll() {
    const connection = await pool.getConnection();
    try {
      const [rows] = await connection.execute(
        'SELECT id, name, email, department, created_at, updated_at FROM employees ORDER BY name'
      );
      return rows;
    } finally {
      connection.release();
    }
  }

  /**
   * Get employee by ID
   */
  static async getById(id) {
    const connection = await pool.getConnection();
    try {
      const [rows] = await connection.execute(
        'SELECT id, name, email, department, created_at, updated_at FROM employees WHERE id = ?',
        [id]
      );
      return rows[0];
    } finally {
      connection.release();
    }
  }

  /**
   * Create new employee
   */
  static async create(name, email, department) {
    const connection = await pool.getConnection();
    try {
      const [result] = await connection.execute(
        'INSERT INTO employees (name, email, department) VALUES (?, ?, ?)',
        [name, email, department]
      );
      return {
        id: result.insertId,
        name,
        email,
        department
      };
    } finally {
      connection.release();
    }
  }

  /**
   * Update employee
   */
  static async update(id, name, email, department) {
    const connection = await pool.getConnection();
    try {
      await connection.execute(
        'UPDATE employees SET name = ?, email = ?, department = ? WHERE id = ?',
        [name, email, department, id]
      );
      return this.getById(id);
    } finally {
      connection.release();
    }
  }

  /**
   * Delete employee
   */
  static async delete(id) {
    const connection = await pool.getConnection();
    try {
      const employee = await this.getById(id);
      await connection.execute('DELETE FROM employees WHERE id = ?', [id]);
      return employee;
    } finally {
      connection.release();
    }
  }
}

module.exports = EmployeeModel;

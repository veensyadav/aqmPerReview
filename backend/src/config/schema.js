/**
 * Database Schema Setup
 * Run this once to create all required tables
 */

const { pool } = require('./database');

const schema = `
-- Employees table
CREATE TABLE IF NOT EXISTS employees (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  department VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Performance Reviews table
CREATE TABLE IF NOT EXISTS performance_reviews (
  id INT AUTO_INCREMENT PRIMARY KEY,
  employee_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  due_date DATE NOT NULL,
  status ENUM('active', 'completed') DEFAULT 'active',
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
  INDEX idx_employee_id (employee_id),
  INDEX idx_status (status)
);

-- Review Assignments table (who reviews whom)
CREATE TABLE IF NOT EXISTS review_assignments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  review_id INT NOT NULL,
  reviewer_employee_id INT NOT NULL,
  assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (review_id) REFERENCES performance_reviews(id) ON DELETE CASCADE,
  FOREIGN KEY (reviewer_employee_id) REFERENCES employees(id) ON DELETE CASCADE,
  UNIQUE KEY unique_assignment (review_id, reviewer_employee_id),
  INDEX idx_review_id (review_id),
  INDEX idx_reviewer_id (reviewer_employee_id)
);

-- Feedback table
CREATE TABLE IF NOT EXISTS feedbacks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  review_id INT NOT NULL,
  reviewer_employee_id INT NOT NULL,
  content LONGTEXT NOT NULL,
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  submitted_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (review_id) REFERENCES performance_reviews(id) ON DELETE CASCADE,
  FOREIGN KEY (reviewer_employee_id) REFERENCES employees(id) ON DELETE CASCADE,
  UNIQUE KEY unique_feedback (review_id, reviewer_employee_id),
  INDEX idx_review_id (review_id),
  INDEX idx_reviewer_id (reviewer_employee_id)
);
`;

const setupDatabase = async () => {
  const connection = await pool.getConnection();
  try {
    // Split and execute individual CREATE TABLE statements
    const statements = schema.split(';').filter(s => s.trim());
    
    for (const statement of statements) {
      if (statement.trim()) {
        await connection.execute(statement + ';');
        console.log('✓ Table created/verified');
      }
    }
    
    console.log('✓ Database schema initialized successfully');
  } catch (error) {
    console.error('✗ Error setting up database schema:', error);
    throw error;
  } finally {
    connection.release();
  }
};

module.exports = { setupDatabase };

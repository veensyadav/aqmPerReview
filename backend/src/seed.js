/**
 * Database seeding script
 * Run once to populate database with demo data
 */

require('dotenv').config();
const { pool } = require('./config/database');
const logger = require('./utils/logger');

const seedData = async () => {
  const connection = await pool.getConnection();
  
  try {
    logger.info('Starting database seeding...');
    
    // Insert employees
    logger.info('Inserting employees...');
    const employees = [
      ['John Doe', 'john@company.com', 'Engineering'],
      ['Jane Smith', 'jane@company.com', 'Marketing'],
      ['Bob Johnson', 'bob@company.com', 'Sales'],
      ['Alice Williams', 'alice@company.com', 'Engineering']
    ];
    
    for (const [name, email, department] of employees) {
      await connection.execute(
        'INSERT IGNORE INTO employees (name, email, department) VALUES (?, ?, ?)',
        [name, email, department]
      );
    }
    
    logger.info('✓ Employees inserted');
    
    // Get employee IDs
    const [emps] = await connection.execute('SELECT id FROM employees ORDER BY id');
    const empIds = emps.map(e => e.id);
    
    if (empIds.length >= 2) {
      // Insert reviews
      logger.info('Inserting performance reviews...');
      const today = new Date();
      const dueDate = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
      
      const reviews = [
        [empIds[0], 'Q4 2025 Performance Review', dueDate.toISOString().split('T')[0]],
        [empIds[1], 'Q4 2025 Performance Review', dueDate.toISOString().split('T')[0]]
      ];
      
      for (const [empId, title, date] of reviews) {
        await connection.execute(
          'INSERT IGNORE INTO performance_reviews (employee_id, title, due_date, status) VALUES (?, ?, ?, ?)',
          [empId, title, date, 'active']
        );
      }
      
      logger.info('✓ Reviews inserted');
      
      // Get review IDs
      const [revs] = await connection.execute('SELECT id FROM performance_reviews ORDER BY id');
      const revIds = revs.map(r => r.id);
      
      if (revIds.length >= 2 && empIds.length >= 3) {
        // Insert assignments
        logger.info('Inserting review assignments...');
        const assignments = [
          [revIds[0], empIds[1]],  // Jane reviews John
          [revIds[0], empIds[2]],  // Bob reviews John
          [revIds[1], empIds[0]]   // John reviews Jane
        ];
        
        for (const [revId, empId] of assignments) {
          await connection.execute(
            'INSERT IGNORE INTO review_assignments (review_id, reviewer_employee_id) VALUES (?, ?)',
            [revId, empId]
          );
        }
        
        logger.info('✓ Assignments inserted');
        
        // Insert sample feedback
        logger.info('Inserting sample feedback...');
        if (revIds.length >= 1) {
          await connection.execute(
            'INSERT IGNORE INTO feedbacks (review_id, reviewer_employee_id, content, rating) VALUES (?, ?, ?, ?)',
            [revIds[0], empIds[1], 'Great work this quarter! Keep it up.', 5]
          );
          logger.info('✓ Feedback inserted');
        }
      }
    }
    
    logger.info('✓ Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    logger.error('Error seeding database', error);
    process.exit(1);
  } finally {
    connection.release();
  }
};

// Run seeding
seedData();

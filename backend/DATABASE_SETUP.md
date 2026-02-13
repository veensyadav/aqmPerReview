# Database Setup Guide

## Overview
This backend now uses **MySQL** as the primary database instead of in-memory storage. The application includes automatic schema initialization on startup.

## Prerequisites
- MySQL Server 5.7+ or 8.0+
- Node.js 14+

## Installation Steps

### 1. Install MySQL Server
**Windows:**
- Download from: https://dev.mysql.com/downloads/mysql/
- Run the installer and follow the wizard
- Note your root password
- Default port is `3306`

**macOS:**
```bash
brew install mysql
brew services start mysql
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get install mysql-server
sudo systemctl start mysql
```

### 2. Create Database
Connect to MySQL and create the database:

```bash
mysql -u root -p
# Enter your root password when prompted
```

In MySQL shell:
```sql
CREATE DATABASE performance_review;
EXIT;
```

### 3. Update Environment Variables
Create `.env` file in the `backend/` directory:

```env
# MySQL Configuration
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password_here
DB_NAME=performance_review

# Server Configuration
PORT=3000
NODE_ENV=development
CORS_ORIGIN=http://localhost:4200

# JWT (optional, for future auth implementation)
JWT_SECRET=your-secret-key-here
```

### 4. Install Dependencies
```bash
cd backend
npm install
```

### 5. Start the Server
```bash
npm start
```

The server will:
1. Test the database connection
2. Initialize the schema (create tables if they don't exist)
3. Run the seed script (insert demo data if tables are empty)
4. Start listening on port 3000

## Database Schema

### Tables

#### `employees`
```sql
CREATE TABLE employees (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  department VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### `performance_reviews`
```sql
CREATE TABLE performance_reviews (
  id INT AUTO_INCREMENT PRIMARY KEY,
  employee_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  due_date DATE NOT NULL,
  status ENUM('draft', 'active', 'completed', 'archived') DEFAULT 'draft',
  created_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
);
```

#### `review_assignments`
```sql
CREATE TABLE review_assignments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  review_id INT NOT NULL,
  reviewer_employee_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_assignment (review_id, reviewer_employee_id),
  FOREIGN KEY (review_id) REFERENCES performance_reviews(id) ON DELETE CASCADE,
  FOREIGN KEY (reviewer_employee_id) REFERENCES employees(id) ON DELETE CASCADE
);
```

#### `feedbacks`
```sql
CREATE TABLE feedbacks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  review_id INT NOT NULL,
  reviewer_employee_id INT NOT NULL,
  content TEXT NOT NULL,
  rating INT CHECK (rating >= 1 AND rating <= 5),
  submitted_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_feedback (review_id, reviewer_employee_id),
  FOREIGN KEY (review_id) REFERENCES performance_reviews(id) ON DELETE CASCADE,
  FOREIGN KEY (reviewer_employee_id) REFERENCES employees(id) ON DELETE CASCADE
);
```

## Demo Data

When the server starts, it automatically populates the database with demo data:

### Employees (4)
- John Doe (john@company.com) - Engineering
- Jane Smith (jane@company.com) - Marketing
- Bob Johnson (bob@company.com) - Sales
- Alice Williams (alice@company.com) - Engineering

### Performance Reviews (2)
- Q4 2025 Performance Review for John Doe (Due: 2026-02-28)
- Q4 2025 Performance Review for Jane Smith (Due: 2026-02-28)

### Review Assignments (3)
- John's review assigned to Jane, Bob, and another employee
- Jane's review assigned to John

### Sample Feedback (1)
- Jane submitted feedback for John (5-star rating)

## Connection Pooling

The application uses MySQL connection pooling with the following configuration:
- **Pool size**: 10 connections
- **Connection timeout**: 10 seconds
- **Idle timeout**: 10 seconds
- **Queue limit**: 10 requests

This ensures efficient database connections under load.

## Troubleshooting

### Connection Refused
```
Error: connect ECONNREFUSED 127.0.0.1:3306
```
**Solution**: Ensure MySQL server is running
```bash
mysql.server start  # macOS
sudo systemctl start mysql  # Linux
# Windows: Use Services or MySQL Workbench
```

### Access Denied
```
Error: Access denied for user 'root'@'localhost'
```
**Solution**: Check `.env` file - verify DB_USER, DB_PASSWORD, and DB_HOST

### Database Does Not Exist
```
Error: Unknown database 'performance_review'
```
**Solution**: Run the database creation command from step 2

### Table Already Exists
The application will skip table creation if tables already exist (safe to run multiple times)

## Resetting the Database

To reset the database to initial state:

```bash
mysql -u root -p performance_review < src/config/schema.sql
```

Or manually:
```bash
mysql -u root -p
USE performance_review;
DROP TABLE feedbacks;
DROP TABLE review_assignments;
DROP TABLE performance_reviews;
DROP TABLE employees;
EXIT;
```

Then restart the server.

## Performance Tips

1. **Indexes**: Add indexes on frequently queried columns:
   ```sql
   CREATE INDEX idx_employee_email ON employees(email);
   CREATE INDEX idx_review_employee ON performance_reviews(employee_id);
   CREATE INDEX idx_assignment_review ON review_assignments(review_id);
   CREATE INDEX idx_feedback_review ON feedbacks(review_id);
   ```

2. **Connection Pool Tuning**: Adjust in `src/config/database.js` if needed
   ```javascript
   const pool = mysql.createPool({
     waitForConnections: true,
     connectionLimit: 10,  // Increase if high concurrency
     queueLimit: 10
   });
   ```

3. **Query Optimization**: Use EXPLAIN to analyze slow queries
   ```sql
   EXPLAIN SELECT * FROM performance_reviews 
   WHERE employee_id = 1 AND status = 'active';
   ```

## Backup and Restore

### Backup
```bash
mysqldump -u root -p performance_review > backup.sql
```

### Restore
```bash
mysql -u root -p performance_review < backup.sql
```

## Next Steps

1. Update frontend `environment.ts` to point to `http://localhost:3000`
2. Test all API endpoints using Postman or the Angular frontend
3. Monitor logs in the terminal for any issues
4. Scale connection pool if handling high traffic

For API endpoint documentation, see [BACKEND_ARCHITECTURE.md](BACKEND_ARCHITECTURE.md)

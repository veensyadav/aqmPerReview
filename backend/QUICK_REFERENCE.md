# Quick Reference Guide

## Backend Architecture Overview

```
HTTP Request
    ↓
Routes (src/routes/*.js)
    ↓
Controllers (src/controllers/*.js)
    ↓
Services (src/services/*.js)
    ↓
Models (src/models/*.js)
    ↓
MySQL Database
```

## File Purpose Reference

### Configuration (`src/config/`)
| File | Purpose |
|------|---------|
| `database.js` | MySQL connection pool setup, testConnection() |
| `schema.js` | Database schema creation, setupDatabase() |

### Models (`src/models/`)
| File | Purpose | Methods |
|------|---------|---------|
| `EmployeeModel.js` | Employee data access | getAll, getById, create, update, delete |
| `PerformanceReviewModel.js` | Review data access | getAll, getById, create, update |
| `FeedbackModel.js` | Feedback data access | create, update, getByReviewAndReviewer, etc. |
| `PendingFeedbackModel.js` | Formatted pending feedback | getPendingForEmployee |

### Services (`src/services/`)
| File | Purpose | Methods |
|------|---------|---------|
| `EmployeeService.js` | Employee business logic | createEmployee, updateEmployee, getAllEmployees |
| `PerformanceReviewService.js` | Review business logic | createReview, updateReview, getAllReviews |
| `ReviewAssignmentService.js` | Assignment business logic | assignReviewer, validateAssignment |
| `FeedbackService.js` | Feedback business logic | submitFeedback, getPendingFeedback |

### Controllers (`src/controllers/`)
| File | Purpose | Handles |
|------|---------|---------|
| `EmployeeController.js` | Employee HTTP endpoints | GET/POST/PUT/DELETE /employees |
| `PerformanceReviewController.js` | Review HTTP endpoints | GET/POST/PUT /reviews |
| `FeedbackController.js` | Feedback HTTP endpoints | POST /reviews/:id/assign, feedback |
| `PendingFeedbackController.js` | Pending feedback endpoints | GET /employees/:id/pending-feedback |

### Routes (`src/routes/`)
| File | Endpoints |
|------|-----------|
| `employeeRoutes.js` | `/employees` and `/employees/:id` |
| `reviewRoutes.js` | `/reviews`, `/reviews/:id`, `/reviews/:id/assign`, `/reviews/:id/feedback` |
| `additionalRoutes.js` | `/employees/:id/pending-feedback` |
| `healthRoutes.js` | `/health` |

### Middleware (`src/middleware/`)
| File | Purpose |
|------|---------|
| `errorHandler.js` | Catch all errors, map to responses |
| `requestLogger.js` | Log all requests with duration |

### Utilities (`src/utils/`)
| File | Purpose |
|------|---------|
| `responseHandler.js` | sendResponse(), sendError() |
| `logger.js` | info(), warn(), error(), debug() |

## Common API Response Format

### Success
```json
{
  "success": true,
  "status": 200,
  "data": {...},
  "message": "Success message"
}
```

### Error
```json
{
  "success": false,
  "status": 400,
  "error": "Error message"
}
```

## Service Method Pattern

```javascript
static async createSomething(param1, param2) {
  try {
    // 1. Validate inputs
    if (!param1) {
      return { success: false, error: 'param1 is required' };
    }
    
    // 2. Call model layer
    const result = await Model.create(param1, param2);
    
    // 3. Return success
    return { success: true, data: result };
  } catch (error) {
    // 4. Handle errors
    if (error.code === 'ER_DUP_ENTRY') {
      return { success: false, error: 'Duplicate entry' };
    }
    return { success: false, error: error.message };
  }
}
```

## Model Method Pattern

```javascript
static async create(param1, param2) {
  const connection = await pool.getConnection();
  try {
    const [result] = await connection.execute(
      'INSERT INTO table_name (col1, col2) VALUES (?, ?)',
      [param1, param2]
    );
    return { id: result.insertId, param1, param2 };
  } finally {
    connection.release();
  }
}
```

## Controller Method Pattern

```javascript
static async createSomething(req, res) {
  try {
    const { param1, param2 } = req.body;
    const result = await Service.createSomething(param1, param2);
    
    if (result.success) {
      sendResponse(res, 201, result.data, 'Created successfully');
    } else {
      sendError(res, 400, result.error);
    }
  } catch (error) {
    sendError(res, 500, error.message);
  }
}
```

## Database Connection

```javascript
// Get a connection
const connection = await pool.getConnection();

try {
  // Use connection
  const [rows] = await connection.execute('SELECT * FROM employees');
  
} finally {
  // ALWAYS release connection
  connection.release();
}
```

## Environment Variables

```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=password
DB_NAME=performance_review

# Server
PORT=3000
NODE_ENV=development
CORS_ORIGIN=http://localhost:4200

# Auth (future)
JWT_SECRET=secret-key
```

## Common SQL Queries

### SELECT with JOIN
```sql
SELECT r.*, e.name as employee_name
FROM performance_reviews r
LEFT JOIN employees e ON r.employee_id = e.id
WHERE r.employee_id = ?
```

### COUNT
```sql
SELECT COUNT(*) as total FROM employees
```

### WITH RELATIONSHIPS
```sql
SELECT * FROM review_assignments
WHERE review_id = ? AND reviewer_employee_id != ?
```

## Common HTTP Status Codes

| Code | Meaning | When to Use |
|------|---------|-------------|
| 200 | OK | Successful GET, PUT, DELETE |
| 201 | Created | Successful POST |
| 400 | Bad Request | Invalid input, validation error |
| 404 | Not Found | Resource doesn't exist |
| 500 | Server Error | Unexpected error |

## Database Field Names

Use **snake_case** for database:
```
employee_id
reviewer_employee_id
due_date
created_date
submitted_date
```

JavaScript receives as snake_case from database.

## Testing an Endpoint

### Using curl
```bash
# GET
curl http://localhost:3000/api/employees

# POST
curl -X POST http://localhost:3000/api/employees \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@test.com","department":"IT"}'

# PUT
curl -X PUT http://localhost:3000/api/employees/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"John Updated"}'

# DELETE
curl -X DELETE http://localhost:3000/api/employees/1
```

### Using Postman
1. Create new request
2. Select method (GET, POST, etc.)
3. Paste URL: `http://localhost:3000/api/...`
4. Set Body tab to "raw" and "JSON"
5. Paste JSON payload
6. Click Send

## Logging

### In Code
```javascript
const logger = require('../utils/logger');

logger.info('Message here');
logger.warn('Warning message');
logger.error('Error message', error);
logger.debug('Debug info');
```

### In Terminal
```
[2024-01-15 10:30:45] ℹ️  Message here
[2024-01-15 10:30:46] ⚠️  Warning message
[2024-01-15 10:30:47] ❌ Error message
[2024-01-15 10:30:48] 🐛 Debug info
```

## Common Errors & Solutions

| Error | Cause | Solution |
|-------|-------|----------|
| `ECONNREFUSED` | MySQL not running | Start MySQL service |
| `Unknown database` | DB doesn't exist | Create database |
| `EADDRINUSE` | Port in use | Kill process or change PORT |
| `ER_DUP_ENTRY` | Duplicate key | Check unique constraints |
| `ER_NO_REFERENCED_ROW` | Foreign key violation | Check foreign key values |

## Development Workflow

### 1. Start Backend
```bash
cd backend
npm run dev  # With auto-reload
```

### 2. Start Frontend (new terminal)
```bash
cd frontend
ng serve
```

### 3. Test Changes
```bash
# Backend: Changes auto-reload
# Frontend: Changes auto-compile

# Test API
curl http://localhost:3000/api/health

# Check browser at http://localhost:4200
```

### 4. Check Logs
- Backend: Terminal output
- Frontend: Browser DevTools Console
- Database: `mysql -u root -p performance_review`

## Adding a New Feature (Example)

### 1. Create Model Method
```javascript
// src/models/NewFeatureModel.js
static async create(data) {
  // Database operation
}
```

### 2. Create Service Method
```javascript
// src/services/NewFeatureService.js
static async createNewFeature(data) {
  // Validation + business logic + call model
}
```

### 3. Create Controller Method
```javascript
// src/controllers/NewFeatureController.js
static async create(req, res) {
  // Extract request + call service + send response
}
```

### 4. Create Route
```javascript
// src/routes/newFeatureRoutes.js
router.post('/', NewFeatureController.create);
```

### 5. Register Route
```javascript
// server.js
app.use('/api/new-feature', newFeatureRoutes);
```

## Database Administration

### Connect to Database
```bash
mysql -u root -p performance_review
```

### View Data
```sql
SELECT * FROM employees;
SELECT * FROM performance_reviews;
SELECT * FROM feedbacks;
```

### Clear Demo Data
```sql
TRUNCATE TABLE feedbacks;
TRUNCATE TABLE review_assignments;
TRUNCATE TABLE performance_reviews;
TRUNCATE TABLE employees;
```

### Check Table Structure
```sql
DESCRIBE employees;
SHOW COLUMNS FROM performance_reviews;
```

## Performance Tips

1. **Use Connection Pool** - Don't create new connections
2. **Add Indexes** - On foreign keys and frequently queried columns
3. **Use EXPLAIN** - Analyze slow queries
4. **Paginate Results** - Don't load all data at once
5. **Cache** - Store frequently accessed data

## Security Checklist

- [ ] Use parameterized queries (prevent SQL injection)
- [ ] Validate all inputs
- [ ] Use HTTPS in production
- [ ] Don't log sensitive data
- [ ] Change default credentials
- [ ] Use environment variables for secrets
- [ ] Implement rate limiting
- [ ] Add authentication/authorization

## Deployment Checklist

- [ ] Set NODE_ENV=production
- [ ] Update CORS_ORIGIN for production URL
- [ ] Use strong passwords for database
- [ ] Enable HTTPS
- [ ] Set up database backups
- [ ] Monitor error logs
- [ ] Test all endpoints
- [ ] Document deployment steps

---

## Quick Command Reference

```bash
# Install dependencies
npm install

# Start backend
npm start

# Start backend with auto-reload
npm run dev

# Start frontend
ng serve

# Test API endpoint
curl http://localhost:3000/api/health

# Connect to database
mysql -u root -p performance_review

# View demo data
mysql -u root -p performance_review -e "SELECT * FROM employees;"

# Restart MySQL
mysql.server restart  # macOS
sudo systemctl restart mysql  # Linux
```

---

**Keep this guide handy while developing!**

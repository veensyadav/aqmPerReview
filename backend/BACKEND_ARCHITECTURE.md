# Backend Architecture - MVC Structure

## Overview
The backend has been refactored from a monolithic 400+ line server.js into a professional **MVC (Model-View-Controller)** architecture with clear separation of concerns.

## Folder Structure
```
backend/
├── src/
│   ├── config/
│   │   ├── database.js        # MySQL connection pool setup
│   │   └── schema.js          # Database schema initialization
│   ├── models/
│   │   ├── EmployeeModel.js
│   │   ├── PerformanceReviewModel.js
│   │   ├── FeedbackModel.js
│   │   └── PendingFeedbackModel.js
│   ├── services/
│   │   ├── EmployeeService.js
│   │   ├── PerformanceReviewService.js
│   │   ├── ReviewAssignmentService.js
│   │   └── FeedbackService.js
│   ├── controllers/
│   │   ├── EmployeeController.js
│   │   ├── PerformanceReviewController.js
│   │   ├── FeedbackController.js
│   │   └── PendingFeedbackController.js
│   ├── routes/
│   │   ├── employeeRoutes.js
│   │   ├── reviewRoutes.js
│   │   ├── additionalRoutes.js
│   │   └── healthRoutes.js
│   ├── middleware/
│   │   ├── errorHandler.js    # Global error handling
│   │   └── requestLogger.js   # Request logging middleware
│   ├── utils/
│   │   ├── responseHandler.js # Standardized API responses
│   │   └── logger.js          # Structured logging
│   └── seed.js               # Demo data population
├── .env                      # Environment variables
├── .env.example             # Example environment file
├── server.js                # Main application entry point
├── package.json
└── DATABASE_SETUP.md        # Database setup instructions
```

## Architecture Layers

### 1. Routes Layer (`src/routes/`)
**Purpose**: Define HTTP endpoints and map them to controllers

**Responsibilities**:
- Define RESTful routes (GET, POST, PUT, DELETE)
- Map routes to appropriate controller methods
- Handle route parameters and middleware

**Example** (`employeeRoutes.js`):
```javascript
const express = require('express');
const router = express.Router();
const EmployeeController = require('../controllers/EmployeeController');

router.get('/', EmployeeController.getAllEmployees);
router.post('/', EmployeeController.createEmployee);
router.get('/:id', EmployeeController.getEmployeeById);
router.put('/:id', EmployeeController.updateEmployee);
router.delete('/:id', EmployeeController.deleteEmployee);

module.exports = router;
```

### 2. Controllers Layer (`src/controllers/`)
**Purpose**: Handle HTTP requests and responses

**Responsibilities**:
- Extract data from HTTP requests
- Call service layer for business logic
- Return standardized HTTP responses
- Map HTTP status codes (200, 201, 400, 404, 500)

**Example** (`EmployeeController.js`):
```javascript
static async getAllEmployees(req, res) {
  try {
    const result = await EmployeeService.getAllEmployees();
    if (result.success) {
      sendResponse(res, 200, result.data, 'Employees retrieved successfully');
    } else {
      sendError(res, 500, result.error);
    }
  } catch (error) {
    sendError(res, 500, error.message);
  }
}
```

### 3. Services Layer (`src/services/`)
**Purpose**: Implement business logic and validation

**Responsibilities**:
- Validate input data (email format, date format, required fields)
- Implement business rules (duplicate checking, status validation)
- Call model layer for database operations
- Handle cross-entity logic (reviews with employees, assignments)
- Return consistent response objects: `{success: boolean, data/error: any}`

**Example** (`EmployeeService.js`):
```javascript
static async createEmployee(name, email, department) {
  try {
    // Validation
    if (!name || !email || !department) {
      return { success: false, error: 'Missing required fields' };
    }
    
    if (!this.isValidEmail(email)) {
      return { success: false, error: 'Invalid email format' };
    }
    
    // Call model layer
    const employee = await EmployeeModel.create(name, email, department);
    return { success: true, data: employee };
  } catch (error) {
    // Handle specific database errors
    if (error.code === 'ER_DUP_ENTRY') {
      return { success: false, error: 'Email already exists' };
    }
    return { success: false, error: error.message };
  }
}
```

### 4. Models Layer (`src/models/`)
**Purpose**: Handle database operations (repository pattern)

**Responsibilities**:
- Define database queries using raw SQL
- Execute queries against MySQL database
- Return raw data without business logic
- Handle connection pooling from config layer

**Methods**:
- `async getAll()` - Fetch all records
- `async getById(id)` - Fetch single record
- `async create(...)` - Insert new record
- `async update(id, ...)` - Update existing record
- `async delete(id)` - Delete record

**Example** (`EmployeeModel.js`):
```javascript
static async create(name, email, department) {
  const connection = await pool.getConnection();
  try {
    const [result] = await connection.execute(
      'INSERT INTO employees (name, email, department) VALUES (?, ?, ?)',
      [name, email, department]
    );
    return { id: result.insertId, name, email, department };
  } finally {
    connection.release();
  }
}
```

### 5. Configuration Layer (`src/config/`)
**Purpose**: Set up and manage external services

**Files**:
- **database.js**: Creates MySQL connection pool with pooling configuration
  - Connection limit: 10
  - Includes `testConnection()` to verify database connectivity
  
- **schema.js**: Initializes database schema on server startup
  - Creates tables if they don't exist
  - Includes `setupDatabase()` function

**Example** (`database.js`):
```javascript
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 10
});

async function testConnection() {
  const connection = await pool.getConnection();
  try {
    await connection.ping();
    console.log('✓ Database connected successfully');
  } finally {
    connection.release();
  }
}
```

### 6. Middleware Layer (`src/middleware/`)
**Purpose**: Handle cross-cutting concerns

**Files**:
- **errorHandler.js**: Global error handling middleware
  - Catches unhandled errors
  - Maps database error codes to HTTP status codes
  - Returns consistent error responses
  
- **requestLogger.js**: Request logging middleware
  - Logs HTTP method, path, status code
  - Measures request duration
  - Uses centralized logger utility

### 7. Utilities Layer (`src/utils/`)
**Purpose**: Provide reusable helper functions

**Files**:
- **responseHandler.js**: Standardized API responses
  - `sendResponse(res, statusCode, data, message)` - Success responses
  - `sendError(res, statusCode, error)` - Error responses
  - Consistent JSON format across all endpoints
  
- **logger.js**: Structured logging
  - `info()`, `warn()`, `error()`, `debug()` methods
  - Includes timestamps
  - Helps with debugging and monitoring

## Request Flow Diagram

```
HTTP Request
    ↓
Routes Layer (expressRoutes)
    ↓
Controller (HTTP request handler)
    ├─ Extract request data
    ├─ Call Service
    └─ Return HTTP response
    ↓
Service Layer (Business logic)
    ├─ Validation
    ├─ Business rules
    ├─ Call Model
    └─ Return {success, data/error}
    ↓
Model Layer (Database operations)
    ├─ Execute SQL query
    ├─ Get connection from pool
    └─ Return raw data
    ↓
Database (MySQL)
```

## API Endpoints

### Employees
```
GET    /api/employees              # Get all employees
GET    /api/employees/:id          # Get specific employee
POST   /api/employees              # Create employee
PUT    /api/employees/:id          # Update employee
DELETE /api/employees/:id          # Delete employee
```

### Performance Reviews
```
GET    /api/reviews                # Get all reviews
GET    /api/reviews/:id            # Get review with assignments
POST   /api/reviews                # Create review
PUT    /api/reviews/:id            # Update review
POST   /api/reviews/:id/assign     # Assign reviewer to review
```

### Feedback
```
POST   /api/reviews/:id/feedback               # Submit feedback
GET    /api/reviews/:id/feedback               # Get all feedback for review
GET    /api/employees/:id/pending-feedback    # Get pending feedback for employee
```

### Health Check
```
GET    /api/health                 # Server status
```

## Response Format

### Success Response
```json
{
  "success": true,
  "status": 200,
  "data": { ... },
  "message": "Operation successful"
}
```

### Error Response
```json
{
  "success": false,
  "status": 400,
  "error": "Error description"
}
```

## Key Design Patterns

### 1. Repository Pattern (Models)
Each model is a repository that encapsulates all database queries for a resource.

**Benefits**:
- Easy to test (can mock models)
- Centralized database logic
- Easy to switch databases (only models need changes)

### 2. Service Layer Pattern
Services contain all business logic separate from HTTP handling.

**Benefits**:
- Reusable business logic
- Can be called from multiple controllers/routes
- Easy to test (no HTTP dependency)

### 3. Dependency Injection
Controllers depend on services, services depend on models.

**Benefits**:
- Loose coupling
- Easy to swap implementations
- Testable in isolation

### 4. Error Handling
Consistent error handling through:
- Try-catch in controllers
- Error handler middleware
- Database error mapping

### 5. Logging
Structured logging throughout all layers for debugging and monitoring.

## Error Handling Flow

```
Database Error (ER_DUP_ENTRY)
    ↓
Model throws error
    ↓
Service catches error
    ├─ If specific error code: return {success: false, error: "Custom message"}
    └─ Else: return {success: false, error: error.message}
    ↓
Controller receives response
    ├─ If success: sendResponse() → HTTP 200/201
    └─ If error: sendError() → HTTP 400/404/500
    ↓
Error Handler Middleware (for uncaught errors)
    ├─ Log error
    └─ sendError() → HTTP 500
```

## Testing Structure

Each layer can be tested independently:

```javascript
// Test Model - Mock database
// Test Service - Mock model, test validation
// Test Controller - Mock service, test HTTP handling
// Integration Test - Real database, full request flow
```

## Best Practices Applied

✓ **Separation of Concerns**: Each layer has single responsibility
✓ **DRY (Don't Repeat Yourself)**: Common logic in utilities and services
✓ **Error Handling**: Comprehensive error handling at each layer
✓ **Logging**: Structured logging for debugging
✓ **Constants**: Status codes, error messages as constants (for future)
✓ **Validation**: Input validation at service layer
✓ **Async/Await**: Modern promise handling
✓ **Connection Pooling**: Efficient database connections

## Migration from In-Memory

The refactoring preserved all API endpoints while adding:
- Persistent MySQL storage
- Professional code organization
- Better error handling
- Structured logging
- Scalable architecture

**Field Name Changes** (In-Memory → Database):
- `employeeId` → `employee_id`
- `reviewerEmployeeId` → `reviewer_employee_id`
- `reviewId` → `review_id`
- `dueDate` → `due_date`
- `createdDate` → `created_date`
- `submittedDate` → `submitted_date`

Frontend should use snake_case in request payloads.

## Performance Considerations

1. **Connection Pool**: Default 10 connections, adjust based on concurrency
2. **Indexes**: Database has indexes on foreign keys and commonly queried fields
3. **Lazy Loading**: Feedback is loaded only when requested
4. **Query Optimization**: Use EXPLAIN to analyze slow queries

## Security Considerations

1. **SQL Injection**: Using parameterized queries (?)
2. **Password**: .env variables prevent hardcoded credentials
3. **CORS**: Configured to only allow frontend origin
4. **Error Messages**: Generic messages in production to prevent information leakage

## Future Enhancements

- Add JWT authentication
- Implement rate limiting
- Add database migrations (Sequelize/TypeORM)
- Add request validation middleware (express-validator)
- Add comprehensive unit tests
- Add API documentation (Swagger/OpenAPI)

## Debugging Tips

1. Check `.env` file configuration
2. Verify MySQL is running: `mysql -u root -p`
3. Check logs in terminal for detailed error messages
4. Use `console.log()` in services for business logic debugging
5. Use `SELECT * FROM [table];` in MySQL for data verification

---

For detailed database setup, see [DATABASE_SETUP.md](DATABASE_SETUP.md)

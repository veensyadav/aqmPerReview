# Architecture Diagrams

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                      Frontend (Angular)                         │
│                   http://localhost:4200                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   Admin      │  │  Employee    │  │  Components  │          │
│  │  Dashboard   │  │  Dashboard   │  │  & Services  │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│                         │                                        │
│                    HTTP Requests                                │
│                         │                                        │
└─────────────────────────┼────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                   Express Server (Node.js)                      │
│                   http://localhost:3000                         │
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐ │
│  │                    Routes Layer                           │ │
│  │  employeeRoutes | reviewRoutes | additionalRoutes        │ │
│  │              healthRoutes                                │ │
│  └────────────────┬────────────────────────────────────────┘ │
│                   │                                            │
│  ┌────────────────▼────────────────────────────────────────┐ │
│  │                Controllers Layer                         │ │
│  │  EmployeeController | PerformanceReviewController       │ │
│  │  FeedbackController | PendingFeedbackController         │ │
│  └────────────────┬────────────────────────────────────────┘ │
│                   │                                            │
│  ┌────────────────▼────────────────────────────────────────┐ │
│  │               Services Layer                            │ │
│  │  EmployeeService | PerformanceReviewService             │ │
│  │  ReviewAssignmentService | FeedbackService              │ │
│  └────────────────┬────────────────────────────────────────┘ │
│                   │                                            │
│  ┌────────────────▼────────────────────────────────────────┐ │
│  │                Models Layer                             │ │
│  │  EmployeeModel | PerformanceReviewModel                 │ │
│  │  FeedbackModel | PendingFeedbackModel                   │ │
│  └────────────────┬────────────────────────────────────────┘ │
│                   │                                            │
│  ┌────────────────▼────────────────────────────────────────┐ │
│  │          Database Layer (MySQL Connection Pool)         │ │
│  │            src/config/database.js                       │ │
│  └────────────────┬────────────────────────────────────────┘ │
│                   │                                            │
└─────────────────────┼──────────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────────┐
│                      MySQL Database                             │
│                  performance_review                             │
│  ┌──────────────┐ ┌─────────────────┐ ┌──────────────────┐    │
│  │  employees   │ │performance_      │ │review_           │    │
│  │  (4 rows)    │ │reviews (2 rows)  │ │assignments(3)    │    │
│  └──────────────┘ └─────────────────┘ └──────────────────┘    │
│  ┌──────────────────────────────┐                             │
│  │      feedbacks (1 row)       │                             │
│  └──────────────────────────────┘                             │
└─────────────────────────────────────────────────────────────────┘
```

## Request Flow Diagram

```
HTTP Request
    │
    ▼
┌─────────────────────────────────────┐
│     Routes (Express Router)         │
│  - Parse URL parameters             │
│  - Route to controller              │
└──────────────────┬──────────────────┘
                   │
                   ▼
┌─────────────────────────────────────┐
│     Controller Layer                │
│  - Extract req.body                 │
│  - Extract req.params               │
│  - Call service                     │
│  - Return response                  │
└──────────────────┬──────────────────┘
                   │
                   ▼
┌─────────────────────────────────────┐
│     Service Layer                   │
│  - Validate inputs                  │
│  - Implement business rules         │
│  - Call models                      │
│  - Return {success, data/error}     │
└──────────────────┬──────────────────┘
                   │
                   ▼
┌─────────────────────────────────────┐
│     Model Layer                     │
│  - Execute SQL queries              │
│  - Use connection pool              │
│  - Return raw database data         │
└──────────────────┬──────────────────┘
                   │
                   ▼
         ┌─────────────────┐
         │  MySQL Database │
         └────────┬────────┘
                  │
                  ▼
         Database executes query
                  │
                  ▼
         Returns result set
                  │
                  ▼
         Model formats data
                  │
                  ▼
         Service handles result
                  │
                  ▼
         Controller formats response
                  │
                  ▼
         Sends HTTP response
```

## Data Flow for Employee Creation

```
Frontend (Angular)
│
├─ User fills form
│  ├─ Name: "John Doe"
│  ├─ Email: "john@company.com"
│  └─ Department: "Engineering"
│
▼
POST /api/employees
{
  "name": "John Doe",
  "email": "john@company.com",
  "department": "Engineering"
}

▼
Controller (EmployeeController.js)
├─ Receives request
├─ Extracts: name, email, department
├─ Calls: EmployeeService.createEmployee()
└─ Returns: Response with status code

▼
Service (EmployeeService.js)
├─ Validates:
│  ├─ name exists?
│  ├─ email exists?
│  ├─ department exists?
│  └─ email format valid?
├─ Calls: EmployeeModel.create()
└─ Returns: {success: true, data: employee}

▼
Model (EmployeeModel.js)
├─ Gets connection from pool
├─ Executes SQL:
│  INSERT INTO employees (name, email, department)
│  VALUES ('John Doe', 'john@company.com', 'Engineering')
├─ Releases connection
└─ Returns: {id: 5, name, email, department}

▼
Response travels back up
├─ Service: {success: true, data: employee}
├─ Controller: HTTP 201 with data
└─ Frontend: Updates employee list

▼
Frontend UI
└─ Updates table with new employee
```

## Database Schema Relationships

```
┌─────────────────────┐
│    employees        │
├─────────────────────┤
│ id (PK)             │
│ name                │
│ email (UNIQUE)      │
│ department          │
│ created_at          │
│ updated_at          │
└────┬────────────────┘
     │
     │ 1:N relationship
     │
     ├──────────────────────────────┐
     │                              │
     ▼                              ▼
┌──────────────────────┐   ┌──────────────────────┐
│performance_reviews   │   │ review_assignments   │
├──────────────────────┤   ├──────────────────────┤
│ id (PK)              │   │ id (PK)              │
│ employee_id (FK)─────┼───│ review_id (FK)───┐   │
│ title                │   │ reviewer_         │   │
│ due_date             │   │ employee_id(FK)───┼──│──┐
│ status               │   │                      │  │
│ created_date         │   │ UNIQUE:              │  │
│ created_at           │   │ (review_id,        │  │
│ updated_at           │   │  reviewer_employee)│  │
└──────┬───────────────┘   └──────────────────────┘  │
       │                                             │
       │ 1:N relationship                            │
       │                                             │
       ▼                                             │
┌──────────────────────┐                             │
│   feedbacks          │                             │
├──────────────────────┤                             │
│ id (PK)              │                             │
│ review_id (FK)───────┼─────────────────────────────┘
│ reviewer_            │
│ employee_id(FK)──────┼─────────┐
│ content              │         │
│ rating (1-5)         │         │
│ submitted_date       │         │
│ created_at           │         │
│ updated_at           │         │
│ UNIQUE:              │         │
│ (review_id,          │         │
│  reviewer_employee)  │         │
└──────────────────────┘         │
                                 │
                                 └──> employees
```

## Folder Structure Visualization

```
backend/
│
├── Configuration & Entry
│   ├── .env
│   ├── .env.example
│   ├── server.js
│   └── package.json
│
├── src/ (Source Code)
│   │
│   ├── config/
│   │   ├── database.js      (Connection pool)
│   │   └── schema.js        (Table definitions)
│   │
│   ├── models/              (Data Access Layer)
│   │   ├── EmployeeModel.js
│   │   ├── PerformanceReviewModel.js
│   │   ├── FeedbackModel.js
│   │   └── PendingFeedbackModel.js
│   │
│   ├── services/            (Business Logic Layer)
│   │   ├── EmployeeService.js
│   │   ├── PerformanceReviewService.js
│   │   ├── ReviewAssignmentService.js
│   │   └── FeedbackService.js
│   │
│   ├── controllers/         (HTTP Handler Layer)
│   │   ├── EmployeeController.js
│   │   ├── PerformanceReviewController.js
│   │   ├── FeedbackController.js
│   │   └── PendingFeedbackController.js
│   │
│   ├── routes/              (API Endpoint Layer)
│   │   ├── employeeRoutes.js
│   │   ├── reviewRoutes.js
│   │   ├── additionalRoutes.js
│   │   └── healthRoutes.js
│   │
│   ├── middleware/          (Cross-Cutting Concerns)
│   │   ├── errorHandler.js
│   │   └── requestLogger.js
│   │
│   ├── utils/               (Helper Utilities)
│   │   ├── responseHandler.js
│   │   └── logger.js
│   │
│   └── seed.js              (Demo Data)
│
└── Documentation/
    ├── DATABASE_SETUP.md
    ├── BACKEND_ARCHITECTURE.md
    ├── REFACTORING_SUMMARY.md
    ├── QUICK_REFERENCE.md
    ├── FILE_INVENTORY.md
    └── ARCHITECTURE_DIAGRAMS.md
```

## Error Handling Flow

```
Unexpected Error
    │
    ▼
    try-catch in Controller
    ├─ Caught?
    │  ├─ Yes: sendError(500)
    │  └─ No: Passes to next middleware
    │
    ▼ (passes to next middleware)
    try-catch in Service
    ├─ Caught?
    │  ├─ Yes: return {success: false, error}
    │  └─ No: Passes to next middleware
    │
    ▼ (passes to next middleware)
    try-catch in Model
    ├─ Caught?
    │  ├─ Yes: Passes up to service
    │  └─ No: Passes to error handler
    │
    ▼
    Error Handler Middleware
    ├─ Maps error code
    ├─ Logs error with stack trace
    └─ sendError() with appropriate HTTP status
    
Results:
├─ ER_DUP_ENTRY → 400 Bad Request
├─ ER_NO_REFERENCED_ROW → 400 Bad Request
└─ Other errors → 500 Internal Server Error
```

## Request Response Cycle Example

```
┌──────────────────────────────────────────────────────────────┐
│ Frontend: POST /api/employees                                │
│ {                                                            │
│   "name": "Alice",                                           │
│   "email": "alice@company.com",                              │
│   "department": "HR"                                         │
│ }                                                            │
└──────────┬───────────────────────────────────────────────────┘
           │
           ▼
┌──────────────────────────────────────────────────────────────┐
│ Routes → employeeRoutes                                      │
│   router.post('/', EmployeeController.createEmployee)        │
└──────────┬───────────────────────────────────────────────────┘
           │
           ▼
┌──────────────────────────────────────────────────────────────┐
│ Controller: EmployeeController.createEmployee                │
│   const { name, email, department } = req.body              │
│   const result = await EmployeeService.createEmployee()      │
│   if (result.success)                                        │
│     sendResponse(res, 201, result.data, "Created...")        │
│   else                                                       │
│     sendError(res, 400, result.error)                        │
└──────────┬───────────────────────────────────────────────────┘
           │
           ▼
┌──────────────────────────────────────────────────────────────┐
│ Service: EmployeeService.createEmployee                      │
│   // Validate inputs                                         │
│   if (!name || !email || !department)                        │
│     return {success: false, error: "Missing fields"}         │
│   // Call model                                              │
│   const employee = await EmployeeModel.create()              │
│   return {success: true, data: employee}                     │
└──────────┬───────────────────────────────────────────────────┘
           │
           ▼
┌──────────────────────────────────────────────────────────────┐
│ Model: EmployeeModel.create                                  │
│   const conn = await pool.getConnection()                    │
│   const [result] = await conn.execute(                       │
│     'INSERT INTO employees...',                              │
│     [name, email, department]                                │
│   )                                                          │
│   return {id: insertId, name, email, department}             │
└──────────┬───────────────────────────────────────────────────┘
           │
           ▼
┌──────────────────────────────────────────────────────────────┐
│ MySQL Database:                                              │
│ INSERT INTO employees (name, email, department)              │
│ VALUES ('Alice', 'alice@company.com', 'HR')                 │
│                                                              │
│ Result: Insert ID = 5                                        │
└──────────┬───────────────────────────────────────────────────┘
           │ (Returns)
           ▼
┌──────────────────────────────────────────────────────────────┐
│ Response travels back up the layers                          │
│   Model → Service → Controller → Routes → Frontend           │
└──────────┬───────────────────────────────────────────────────┘
           │
           ▼
┌──────────────────────────────────────────────────────────────┐
│ Frontend: HTTP 201 Created                                   │
│ {                                                            │
│   "success": true,                                           │
│   "status": 201,                                             │
│   "data": {                                                  │
│     "id": 5,                                                 │
│     "name": "Alice",                                         │
│     "email": "alice@company.com",                            │
│     "department": "HR"                                       │
│   },                                                         │
│   "message": "Employee created successfully"                 │
│ }                                                            │
│                                                              │
│ Frontend: Updates employee list with new employee            │
└──────────────────────────────────────────────────────────────┘
```

## Connection Pool Management

```
Connection Pool
(10 connections max)

┌──────────────────────────────────────┐
│  Available Connections  │  In Use     │
├──────────────────────────────────────┤
│  [1][2][3][4][5]        │  [6][7]    │
│  [8][9][10]             │            │
└──────────────────────────────────────┘

Request comes in:
   ├─ Check pool for available connection
   ├─ If available: Use it
   ├─ If none available: Wait in queue
   └─ After request: Return to pool

Benefits:
   ├─ Reuse connections (no overhead)
   ├─ Limit open connections
   ├─ Queue overflow protection
   └─ Better performance
```

## Middleware Execution Order

```
Request
   │
   ├─ CORS Middleware
   │  └─ Allow cross-origin requests
   │
   ├─ Body Parser Middleware
   │  └─ Parse JSON body
   │
   ├─ Request Logger Middleware
   │  └─ Log request details
   │
   ├─ Routes Middleware
   │  └─ Match route and execute handler
   │
   ├─ Error Handler Middleware
   │  └─ Catch any errors
   │
   ▼
Response
```

---

**These diagrams provide a visual understanding of:**
- System architecture
- Request/response flow
- Database relationships
- Folder structure
- Error handling
- Connection pooling
- Middleware execution
- Complete request cycle

Keep this file handy for reference!

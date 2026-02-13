require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

// Import configuration
const { testConnection } = require('./src/config/database');
const { setupDatabase } = require('./src/config/schema');

// Import middleware
const errorHandler = require('./src/middleware/errorHandler');
const requestLogger = require('./src/middleware/requestLogger');
const logger = require('./src/utils/logger');

// Import routes
const employeeRoutes = require('./src/routes/employeeRoutes');
const reviewRoutes = require('./src/routes/reviewRoutes');
const additionalRoutes = require('./src/routes/additionalRoutes');
const healthRoutes = require('./src/routes/healthRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// ===== MIDDLEWARE =====
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:4200',
  credentials: true
}));

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(requestLogger);

// ===== ROUTES =====

// Health check (before auth, no database needed)
app.use('/api', healthRoutes);

// Employee routes
app.use('/api/employees', employeeRoutes);

// Review routes
app.use('/api/reviews', reviewRoutes);

// Additional routes (pending feedback, etc.)
app.use('/api/employees', additionalRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    status: 404,
    error: 'Route not found'
  });
});

// ===== ERROR HANDLING =====
app.use(errorHandler);

// ===== INITIALIZATION =====

const initializeServer = async () => {
  try {
    logger.info('🚀 Starting Performance Review API Server...');
    
    // Test database connection
    logger.info('Testing database connection...');
    await testConnection();
    
    // Setup database schema
    logger.info('Initializing database schema...');
    await setupDatabase();
    
    // Start server
    app.listen(PORT, () => {
      logger.info(`✓ Server is running on http://localhost:${PORT}`);
      logger.info(`✓ CORS enabled for ${process.env.CORS_ORIGIN || 'http://localhost:4200'}`);
      logger.info(`✓ Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    logger.error('Failed to start server', error);
    process.exit(1);
  }
};

// Start the server
initializeServer();

module.exports = app;

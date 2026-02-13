/**
 * Error handling middleware
 */

const { sendError } = require('../utils/responseHandler');
const logger = require('../utils/logger');

const errorHandler = (err, req, res, next) => {
  logger.error('Unhandled error', {
    message: err.message,
    stack: err.stack,
    url: req.url
  });
  
  // Database errors
  if (err.code === 'ER_DUP_ENTRY') {
    return sendError(res, 400, 'Duplicate entry - value already exists');
  }
  
  if (err.code === 'ER_BAD_FIELD_ERROR') {
    return sendError(res, 400, 'Invalid field in request');
  }
  
  // Generic errors
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';
  
  return sendError(res, statusCode, message);
};

module.exports = errorHandler;

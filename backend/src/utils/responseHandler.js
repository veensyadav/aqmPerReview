/**
 * Response handler utility for consistent API responses
 */

const sendResponse = (res, statusCode, data, message = null) => {
  const response = {
    success: true,
    status: statusCode,
    data: data
  };
  
  if (message) {
    response.message = message;
  }
  
  return res.status(statusCode).json(response);
};

const sendError = (res, statusCode, error) => {
  const response = {
    success: false,
    status: statusCode,
    error: error
  };
  
  return res.status(statusCode).json(response);
};

module.exports = {
  sendResponse,
  sendError
};

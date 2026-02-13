/**
 * Logger utility for consistent logging
 */

const log = (level, message, data = null) => {
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] [${level.toUpperCase()}] ${message}`;
  
  if (data) {
    console.log(logMessage, data);
  } else {
    console.log(logMessage);
  }
};

const info = (message, data = null) => log('info', message, data);
const warn = (message, data = null) => log('warn', message, data);
const error = (message, data = null) => log('error', message, data);
const debug = (message, data = null) => {
  if (process.env.NODE_ENV === 'development') {
    log('debug', message, data);
  }
};

module.exports = {
  info,
  warn,
  error,
  debug
};

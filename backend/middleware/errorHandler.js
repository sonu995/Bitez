// Centralized error handling middleware for BITEZ Backend
const fs = require('fs');
const path = require('path');
const { IS_PROD } = require('../config/env');

function errorHandler(err, req, res, next) {
  const statusCode = res.statusCode >= 400 ? res.statusCode : 500;
  
  // Log critical 500 errors to disk and stdout
  if (statusCode >= 500) {
    const errorLogLine = `[${new Date().toISOString()}] [CRITICAL ${statusCode}] ${req.method} ${req.originalUrl}\n${err.stack || err.message}\n`;
    try {
      fs.appendFileSync(path.join(__dirname, '..', 'server_errors.log'), errorLogLine);
    } catch (e) {}
    console.error(`[Server Error ${statusCode}] ${req.method} ${req.originalUrl}:`, err.message);
  }

  // Handle Mongoose / MongoDB specific errors gracefully
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid identifier: ${err.value}`
    });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'Field';
    return res.status(400).json({
      success: false,
      message: `${field.charAt(0).toUpperCase() + field.slice(1)} is already registered`
    });
  }

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(val => val.message);
    return res.status(400).json({
      success: false,
      message: messages.join(', ')
    });
  }

  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: 'Not authorized — Invalid or expired authentication token'
    });
  }

  // Sanitize message for users in production
  const userMessage = IS_PROD && statusCode >= 500
    ? 'An unexpected internal server error occurred. Please try again later.'
    : (err.message || 'Server Error');

  return res.status(statusCode).json({
    success: false,
    message: userMessage,
    ...(IS_PROD ? {} : { stack: err.stack })
  });
}

function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `API endpoint ${req.method} ${req.originalUrl} not found`
  });
}

module.exports = {
  errorHandler,
  notFoundHandler
};

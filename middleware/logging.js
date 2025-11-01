// Logging middleware for API requests and responses
const { ApiLog } = require('../models');
const winston = require('winston');
const path = require('path');

// Create logger instance
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'gold-futures-api' },
  transports: [
    new winston.transports.File({ 
      filename: 'logs/error.log', 
      level: 'error' 
    }),
    new winston.transports.File({ 
      filename: 'logs/combined.log' 
    })
  ]
});

// Add console transport for development
if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple()
    )
  }));
}

// Request logging middleware
const logRequest = (req, res, next) => {
  const startTime = Date.now();
  
  logger.info('API Request', {
    method: req.method,
    endpoint: req.originalUrl,
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });

  // Override res.json to capture response
  const originalJson = res.json;
  res.json = function(data) {
    const responseTime = Date.now() - startTime;
    
    logger.info('API Response', {
      method: req.method,
      endpoint: req.originalUrl,
      statusCode: res.statusCode,
      responseTime: `${responseTime}ms`
    });

    // Save to database
    if (process.env.NODE_ENV !== 'test') {
      ApiLog.logRequest({
        method: req.method,
        endpoint: req.originalUrl,
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        requestBody: req.body,
        queryParams: req.query,
        responseStatus: res.statusCode,
        responseTime: responseTime,
        responseBody: data,
        error: data.success ? null : data.error
      }).catch(err => {
        logger.error('Failed to save API log', { error: err.message });
      });
    }

    return originalJson.call(this, data);
  };

  next();
};

// Error logging middleware
const logError = (err, req, res, next) => {
  logger.error('API Error', {
    error: err.message,
    stack: err.stack,
    method: req.method,
    endpoint: req.originalUrl,
    ip: req.ip
  });

  next(err);
};

// Performance monitoring middleware
const performanceMonitor = (req, res, next) => {
  const startTime = process.hrtime();
  
  res.on('finish', () => {
    const [seconds, nanoseconds] = process.hrtime(startTime);
    const responseTime = seconds * 1000 + nanoseconds / 1000000;
    
    if (responseTime > 1000) {
      logger.warn('Slow Request', {
        method: req.method,
        endpoint: req.originalUrl,
        responseTime: `${responseTime.toFixed(2)}ms`
      });
    }
  });

  next();
};

module.exports = {
  logger,
  logRequest,
  logError,
  performanceMonitor
};

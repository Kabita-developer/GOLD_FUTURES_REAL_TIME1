// Validation middleware for API endpoints
const { body, param, query, validationResult } = require('express-validator');

// Validation error handler
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: errors.array()
    });
  }
  next();
};

// Gold symbol validation
const validateGoldSymbol = param('symbol')
  .isIn(['GC', 'XAUUSD', 'GOLD', 'GLD'])
  .withMessage('Invalid gold symbol. Must be one of: GC, XAUUSD, GOLD, GLD');

// Query symbol validation
const validateQuerySymbol = query('symbol')
  .optional()
  .isIn(['GC', 'XAUUSD', 'GOLD', 'GLD'])
  .withMessage('Invalid gold symbol. Must be one of: GC, XAUUSD, GOLD, GLD');

// Days validation for historical data
const validateDays = query('days')
  .optional()
  .isInt({ min: 1, max: 365 })
  .withMessage('Days must be between 1 and 365');

// Date validation
const validateDate = query('date')
  .optional()
  .isISO8601()
  .withMessage('Date must be in ISO 8601 format');

// Date range validation
const validateDateRange = [
  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('Start date must be in ISO 8601 format'),
  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('End date must be in ISO 8601 format'),
  (req, res, next) => {
    const { startDate, endDate } = req.query;
    if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
      return res.status(400).json({
        success: false,
        error: 'Start date must be before end date'
      });
    }
    next();
  }
];

// Pagination validation
const validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
];

// Source validation
const validateSource = query('source')
  .optional()
  .isIn(['Alpha Vantage', 'Finnhub', 'IEX Cloud', 'Quandl'])
  .withMessage('Invalid source. Must be one of: Alpha Vantage, Finnhub, IEX Cloud, Quandl');

// Custom validation for gold price data
const validateGoldPriceData = (data) => {
  const errors = [];
  
  if (!data.symbol) {
    errors.push('Symbol is required');
  } else if (!['GC', 'XAUUSD', 'GOLD', 'GLD'].includes(data.symbol)) {
    errors.push('Invalid symbol');
  }
  
  if (!data.price || typeof data.price !== 'number' || data.price <= 0) {
    errors.push('Price must be a positive number');
  }
  
  if (typeof data.change !== 'number') {
    errors.push('Change must be a number');
  }
  
  if (typeof data.changePercent !== 'number') {
    errors.push('Change percent must be a number');
  }
  
  if (!data.source) {
    errors.push('Source is required');
  } else if (!['Alpha Vantage', 'Finnhub', 'IEX Cloud', 'Quandl'].includes(data.source)) {
    errors.push('Invalid source');
  }
  
  if (!data.lastUpdate) {
    errors.push('Last update is required');
  } else if (isNaN(new Date(data.lastUpdate).getTime())) {
    errors.push('Invalid last update date');
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
};

module.exports = {
  handleValidationErrors,
  validateGoldSymbol,
  validateQuerySymbol,
  validateDays,
  validateDate,
  validateDateRange,
  validatePagination,
  validateSource,
  validateGoldPriceData
};

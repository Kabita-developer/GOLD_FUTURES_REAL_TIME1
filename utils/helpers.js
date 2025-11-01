// Utility helper functions
const crypto = require('crypto');

// Generate unique ID
const generateId = () => {
  return crypto.randomBytes(16).toString('hex');
};

// Format currency
const formatCurrency = (amount, currency = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency
  }).format(amount);
};

// Format percentage
const formatPercentage = (value, decimals = 2) => {
  return `${value >= 0 ? '+' : ''}${value.toFixed(decimals)}%`;
};

// Calculate percentage change
const calculatePercentageChange = (current, previous) => {
  if (!previous || previous === 0) return 0;
  return ((current - previous) / previous) * 100;
};

// Validate email
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validate date
const isValidDate = (dateString) => {
  const date = new Date(dateString);
  return date instanceof Date && !isNaN(date);
};

// Format date
const formatDate = (date, format = 'YYYY-MM-DD') => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  
  switch (format) {
    case 'YYYY-MM-DD':
      return `${year}-${month}-${day}`;
    case 'DD/MM/YYYY':
      return `${day}/${month}/${year}`;
    case 'MM/DD/YYYY':
      return `${month}/${day}/${year}`;
    default:
      return d.toISOString();
  }
};

// Sleep function
const sleep = (ms) => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

// Retry function
const retry = async (fn, retries = 3, delay = 1000) => {
  try {
    return await fn();
  } catch (error) {
    if (retries > 0) {
      await sleep(delay);
      return retry(fn, retries - 1, delay * 2);
    }
    throw error;
  }
};

// Deep clone object
const deepClone = (obj) => {
  return JSON.parse(JSON.stringify(obj));
};

// Check if object is empty
const isEmpty = (obj) => {
  return Object.keys(obj).length === 0;
};

// Sanitize string
const sanitizeString = (str) => {
  return str.replace(/[<>]/g, '').trim();
};

// Generate random string
const generateRandomString = (length = 10) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

// Validate gold symbol
const isValidGoldSymbol = (symbol) => {
  const validSymbols = ['GC', 'XAUUSD', 'GOLD', 'GLD'];
  return validSymbols.includes(symbol);
};

// Validate data source
const isValidDataSource = (source) => {
  const validSources = ['Alpha Vantage', 'Finnhub', 'IEX Cloud', 'Quandl'];
  return validSources.includes(source);
};

// Calculate moving average
const calculateMovingAverage = (data, period) => {
  if (data.length < period) return null;
  
  const sum = data.slice(0, period).reduce((acc, val) => acc + val, 0);
  return sum / period;
};

// Calculate standard deviation
const calculateStandardDeviation = (data) => {
  const mean = data.reduce((acc, val) => acc + val, 0) / data.length;
  const variance = data.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / data.length;
  return Math.sqrt(variance);
};

// Format response time
const formatResponseTime = (ms) => {
  if (ms < 1000) return `${ms}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(2)}s`;
  return `${(ms / 60000).toFixed(2)}m`;
};

// Parse query parameters
const parseQueryParams = (query) => {
  const parsed = {};
  for (const [key, value] of Object.entries(query)) {
    if (value === 'true') parsed[key] = true;
    else if (value === 'false') parsed[key] = false;
    else if (!isNaN(value) && value !== '') parsed[key] = Number(value);
    else parsed[key] = value;
  }
  return parsed;
};

module.exports = {
  generateId,
  formatCurrency,
  formatPercentage,
  calculatePercentageChange,
  isValidEmail,
  isValidDate,
  formatDate,
  sleep,
  retry,
  deepClone,
  isEmpty,
  sanitizeString,
  generateRandomString,
  isValidGoldSymbol,
  isValidDataSource,
  calculateMovingAverage,
  calculateStandardDeviation,
  formatResponseTime,
  parseQueryParams
};

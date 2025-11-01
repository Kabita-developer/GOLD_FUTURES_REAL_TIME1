// Environment Configuration for Gold Futures API
require('dotenv').config();

module.exports = {
  // Server Configuration
  PORT: process.env.PORT || 4003,
  NODE_ENV: process.env.NODE_ENV || 'development',
  
  // API Keys - Replace 'demo' with your actual keys
  ALPHA_VANTAGE_API_KEY: process.env.ALPHA_VANTAGE_API_KEY || 'demo',
  FINNHUB_API_KEY: process.env.FINNHUB_API_KEY || 'demo',
  IEX_CLOUD_API_KEY: process.env.IEX_CLOUD_API_KEY || 'demo',
  QUANDL_API_KEY: process.env.QUANDL_API_KEY || 'demo',
  
  // Database Configuration
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/gold-api',
  
  // Rate Limiting
  RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 60000,
  RATE_LIMIT_MAX_REQUESTS: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  
  // Cache Configuration
  CACHE_DURATION: parseInt(process.env.CACHE_DURATION) || 60000,
  GOLD_DATA_REFRESH_INTERVAL: parseInt(process.env.GOLD_DATA_REFRESH_INTERVAL) || 30000,
  
  // WebSocket Configuration
  WS_PORT: parseInt(process.env.WS_PORT) || 8080,
  
  // Logging
  LOG_LEVEL: process.env.LOG_LEVEL || 'info',
  LOG_FILE: process.env.LOG_FILE || 'logs/app.log',
  
  // Security
  JWT_SECRET: process.env.JWT_SECRET || 'your_jwt_secret_key_here',
  API_VERSION: process.env.API_VERSION || 'v1',
  
  // External API Timeouts
  API_TIMEOUT: parseInt(process.env.API_TIMEOUT) || 10000,
  MAX_RETRIES: parseInt(process.env.MAX_RETRIES) || 3,
  
  // Gold futures symbols
  GOLD_SYMBOLS: {
    'GC': 'Gold Futures (COMEX)',
    'XAUUSD': 'Gold Spot Price (USD)',
    'GOLD': 'Gold ETF',
    'GLD': 'SPDR Gold Trust'
  }
};

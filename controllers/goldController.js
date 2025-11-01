// Gold Controller for handling gold-related API endpoints
const { GoldPrice, HistoricalData } = require('../models');
const goldDataService = require('../services/GoldDataService');
const { AppError } = require('../middleware/errorHandler');
const { logger } = require('../middleware/logging');

// Simple in-memory "current gold data"
let currentGold = {
  symbol: "XAUUSD",
  price: 2085.91,
  change: 1.72,
  changePercent: 0.08,
  high: 2095.43,
  low: 2077.54,
  open: 2084.19,
  previousClose: 2084.19,
  volume: 434610,
  lastUpdate: new Date().toISOString(),
  source: "Alpha Vantage (Mock)"
};

// Function to randomly update the gold price every second
setInterval(() => {
  const change = (Math.random() * 2 - 1).toFixed(2); // Random change between -1 and +1
  currentGold.price = +(currentGold.price + parseFloat(change)).toFixed(2);
  currentGold.change = +change;
  currentGold.changePercent = +((change / currentGold.previousClose) * 100).toFixed(2);
  currentGold.high = Math.max(currentGold.high, currentGold.price);
  currentGold.low = Math.min(currentGold.low, currentGold.price);
  currentGold.lastUpdate = new Date().toISOString();
}, 1000);

exports.getCurrentGold = (req, res) => {
  res.json({
    success: true,
    data: currentGold,
    cached: false
  });
};

class GoldController {
  // Get current gold price
  async getCurrentPrice(req, res, next) {
    try {
      const { symbol = 'XAUUSD' } = req.query;
      
      // Check cache first
      const cachedData = goldDataService.getCachedData(symbol);
      if (cachedData) {
        return res.json({
          success: true,
          data: cachedData,
          cached: true,
          cacheAge: Math.round((Date.now() - goldDataService.lastFetch.get(`gold_${symbol}`)) / 1000) + ' seconds'
        });
      }

      // Fetch fresh data
      const data = await goldDataService.getGoldData(symbol);
      goldDataService.setCachedData(symbol, data);

      res.json({
        success: true,
        data: data,
        cached: false
      });
    } catch (error) {
      logger.error('Error getting current price', { error: error.message, symbol: req.query.symbol });
      next(new AppError('Failed to fetch current gold price', 500));
    }
  }

  // Get gold price by symbol
  async getPriceBySymbol(req, res, next) {
    try {
      const { symbol } = req.params;
      const data = await goldDataService.getGoldData(symbol);
      
      res.json({
        success: true,
        data: data
      });
    } catch (error) {
      logger.error('Error getting price by symbol', { error: error.message, symbol: req.params.symbol });
      next(new AppError('Failed to fetch gold price for symbol', 500));
    }
  }

  // Get historical data
  async getHistoricalData(req, res, next) {
    try {
      const { symbol } = req.params;
      const { days = 30 } = req.query;
      
      const data = await goldDataService.getHistoricalData(symbol, parseInt(days));
      
      res.json({
        success: true,
        data: data,
        symbol: symbol,
        days: parseInt(days)
      });
    } catch (error) {
      logger.error('Error getting historical data', { error: error.message, symbol: req.params.symbol });
      next(new AppError('Failed to fetch historical data', 500));
    }
  }

  // Get available symbols
  async getSymbols(req, res, next) {
    try {
      const config = require('../config/env');
      res.json({
        success: true,
        symbols: config.GOLD_SYMBOLS
      });
    } catch (error) {
      logger.error('Error getting symbols', { error: error.message });
      next(new AppError('Failed to fetch available symbols', 500));
    }
  }

  // Get price from database
  async getPriceFromDB(req, res, next) {
    try {
      const { symbol } = req.params;
      const { limit = 10 } = req.query;
      
      const prices = await GoldPrice.find({ symbol })
        .sort({ timestamp: -1 })
        .limit(parseInt(limit));
      
      res.json({
        success: true,
        data: prices,
        count: prices.length
      });
    } catch (error) {
      logger.error('Error getting price from DB', { error: error.message, symbol: req.params.symbol });
      next(new AppError('Failed to fetch price from database', 500));
    }
  }

  // Get historical data from database
  async getHistoricalDataFromDB(req, res, next) {
    try {
      const { symbol } = req.params;
      const { days = 30, startDate, endDate } = req.query;
      
      let data;
      if (startDate && endDate) {
        data = await HistoricalData.getHistoricalData(
          symbol, 
          new Date(startDate), 
          new Date(endDate)
        );
      } else {
        data = await HistoricalData.getDataByDateRange(symbol, parseInt(days));
      }
      
      res.json({
        success: true,
        data: data,
        symbol: symbol,
        count: data.length
      });
    } catch (error) {
      logger.error('Error getting historical data from DB', { error: error.message, symbol: req.params.symbol });
      next(new AppError('Failed to fetch historical data from database', 500));
    }
  }

  // Get price statistics
  async getPriceStatistics(req, res, next) {
    try {
      const { symbol } = req.params;
      const { days = 30 } = req.query;
      
      const stats = await HistoricalData.getPriceStatistics(symbol, parseInt(days));
      
      res.json({
        success: true,
        data: stats[0] || {},
        symbol: symbol,
        days: parseInt(days)
      });
    } catch (error) {
      logger.error('Error getting price statistics', { error: error.message, symbol: req.params.symbol });
      next(new AppError('Failed to fetch price statistics', 500));
    }
  }

  // Clear cache
  async clearCache(req, res, next) {
    try {
      goldDataService.clearCache();
      
      res.json({
        success: true,
        message: 'Cache cleared successfully'
      });
    } catch (error) {
      logger.error('Error clearing cache', { error: error.message });
      next(new AppError('Failed to clear cache', 500));
    }
  }
}

module.exports = new GoldController();

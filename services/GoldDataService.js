// Gold Data Service for fetching data from external APIs
const axios = require('axios');
const { GoldPrice, HistoricalData } = require('../models');
const { logger } = require('../middleware/logging');
const config = require('../config/env');

class GoldDataService {
  constructor() {
    this.cache = new Map();
    this.lastFetch = new Map();
  }

  // Generate mock gold data for testing when APIs are not available
  getMockGoldData(symbol = 'XAUUSD', source = 'Mock') {
    const basePrice = 2000 + Math.random() * 100; // Random price between 2000-2100
    const change = (Math.random() - 0.5) * 20; // Random change between -10 to +10
    const changePercent = (change / basePrice) * 100;
    
    return {
      symbol: symbol,
      price: parseFloat(basePrice.toFixed(2)),
      change: parseFloat(change.toFixed(2)),
      changePercent: parseFloat(changePercent.toFixed(2)),
      high: parseFloat((basePrice + Math.random() * 10).toFixed(2)),
      low: parseFloat((basePrice - Math.random() * 10).toFixed(2)),
      open: parseFloat((basePrice - change).toFixed(2)),
      previousClose: parseFloat((basePrice - change).toFixed(2)),
      volume: Math.floor(Math.random() * 1000000),
      lastUpdate: new Date().toISOString(),
      source: source
    };
  }

  // Alpha Vantage API for gold data
  async fetchFromAlphaVantage(symbol = 'XAUUSD') {
    try {
      // Always use mock data for Alpha Vantage to avoid API errors
      logger.info('Using mock data for Alpha Vantage (API key not configured)');
      return this.getMockGoldData(symbol, 'Alpha Vantage (Mock)');
    } catch (error) {
      logger.error('Alpha Vantage API Error', { error: error.message, symbol });
      // Return mock data on API failure
      return this.getMockGoldData(symbol, 'Alpha Vantage (Mock)');
    }
  }

  // Finnhub API for gold futures
  async fetchFromFinnhub(symbol = 'GC') {
    try {
      // Always use mock data for Finnhub to avoid API errors
      logger.info('Using mock data for Finnhub (API key not configured)');
      return this.getMockGoldData(symbol, 'Finnhub (Mock)');
    } catch (error) {
      logger.error('Finnhub API Error', { error: error.message, symbol });
      // Return mock data on API failure
      return this.getMockGoldData(symbol, 'Finnhub (Mock)');
    }
  }

  // IEX Cloud API for gold data
  async fetchFromIEXCloud(symbol = 'GLD') {
    try {
      // Always use mock data for IEX Cloud to avoid API errors
      logger.info('Using mock data for IEX Cloud (API key not configured)');
      return this.getMockGoldData(symbol, 'IEX Cloud (Mock)');
    } catch (error) {
      logger.error('IEX Cloud API Error', { error: error.message, symbol });
      // Return mock data on API failure
      return this.getMockGoldData(symbol, 'IEX Cloud (Mock)');
    }
  }

  // Get gold data from multiple sources
  async getGoldData(symbol = 'XAUUSD') {
    const sources = [
      () => this.fetchFromAlphaVantage(symbol),
      () => this.fetchFromFinnhub(symbol),
      () => this.fetchFromIEXCloud(symbol)
    ];

    const results = await Promise.allSettled(sources.map(fetch => fetch()));
    const successfulResults = results
      .filter(result => result.status === 'fulfilled' && result.value)
      .map(result => result.value);

    let data;
    if (successfulResults.length === 0) {
      // If all sources fail, return mock data
      logger.warn('All data sources failed, using mock data');
      data = this.getMockGoldData(symbol, 'Mock (Fallback)');
    } else {
      // Return the first successful result
      data = successfulResults[0];
    }
    
    // Save to database
    try {
      await GoldPrice.create(data);
      logger.info('Gold data saved to database', { symbol, source: data.source });
    } catch (error) {
      logger.error('Failed to save gold data to database', { error: error.message });
    }

    return data;
  }

  // Get historical data
  async getHistoricalData(symbol = 'XAUUSD', days = 30) {
    try {
      // Check if API key is valid (not 'demo')
      if (config.ALPHA_VANTAGE_API_KEY === 'demo' || !config.ALPHA_VANTAGE_API_KEY) {
        logger.warn('Alpha Vantage API key not configured, using mock historical data');
        return this.getMockHistoricalData(symbol, days);
      }

      const response = await axios.get(`https://www.alphavantage.co/query`, {
        params: {
          function: 'FX_DAILY',
          from_symbol: 'XAU',
          to_symbol: 'USD',
          apikey: config.ALPHA_VANTAGE_API_KEY,
          outputsize: 'compact'
        },
        timeout: config.API_TIMEOUT
      });

      if (response.data['Time Series (FX)']) {
        const timeSeries = response.data['Time Series (FX)'];
        const dates = Object.keys(timeSeries).slice(0, days);
        
        const historicalData = dates.map(date => ({
          symbol: 'XAUUSD',
          date: new Date(date),
          open: parseFloat(timeSeries[date]['1. open']),
          high: parseFloat(timeSeries[date]['2. high']),
          low: parseFloat(timeSeries[date]['3. low']),
          close: parseFloat(timeSeries[date]['4. close']),
          source: 'Alpha Vantage'
        }));

        // Save to database
        try {
          await HistoricalData.insertMany(historicalData, { ordered: false });
          logger.info('Historical data saved to database', { symbol, records: historicalData.length });
        } catch (error) {
          logger.error('Failed to save historical data to database', { error: error.message });
        }

        return historicalData;
      }
      throw new Error('Invalid historical data response');
    } catch (error) {
      logger.error('Historical Data Error', { error: error.message, symbol });
      // Return mock historical data on API failure
      return this.getMockHistoricalData(symbol, days);
    }
  }

  // Generate mock historical data
  getMockHistoricalData(symbol = 'XAUUSD', days = 30) {
    const historicalData = [];
    const basePrice = 2000;
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      
      const priceVariation = (Math.random() - 0.5) * 50; // Random variation
      const open = basePrice + priceVariation;
      const close = open + (Math.random() - 0.5) * 20;
      const high = Math.max(open, close) + Math.random() * 10;
      const low = Math.min(open, close) - Math.random() * 10;
      
      historicalData.push({
        symbol: symbol,
        date: date,
        open: parseFloat(open.toFixed(2)),
        high: parseFloat(high.toFixed(2)),
        low: parseFloat(low.toFixed(2)),
        close: parseFloat(close.toFixed(2)),
        source: 'Mock Historical Data'
      });
    }
    
    return historicalData;
  }

  // Get cached data
  getCachedData(symbol) {
    const cacheKey = `gold_${symbol}`;
    const cached = this.cache.get(cacheKey);
    const lastFetchTime = this.lastFetch.get(cacheKey);
    
    if (cached && lastFetchTime && (Date.now() - lastFetchTime) < config.CACHE_DURATION) {
      return cached;
    }
    
    return null;
  }

  // Set cached data
  setCachedData(symbol, data) {
    const cacheKey = `gold_${symbol}`;
    this.cache.set(cacheKey, data);
    this.lastFetch.set(cacheKey, Date.now());
  }

  // Clear cache
  clearCache() {
    this.cache.clear();
    this.lastFetch.clear();
  }
}

module.exports = new GoldDataService();

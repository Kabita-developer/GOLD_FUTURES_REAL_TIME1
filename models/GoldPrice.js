const mongoose = require('mongoose');

// Gold Price Schema
const goldPriceSchema = new mongoose.Schema({
  symbol: {
    type: String,
    required: true,
    enum: ['GC', 'XAUUSD', 'GOLD', 'GLD'],
    index: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  change: {
    type: Number,
    required: true
  },
  changePercent: {
    type: Number,
    required: true
  },
  high: {
    type: Number,
    min: 0
  },
  low: {
    type: Number,
    min: 0
  },
  open: {
    type: Number,
    min: 0
  },
  previousClose: {
    type: Number,
    min: 0
  },
  volume: {
    type: Number,
    min: 0
  },
  source: {
    type: String,
    required: true,
    enum: ['Alpha Vantage', 'Finnhub', 'IEX Cloud', 'Quandl', 'Mock', 'Alpha Vantage (Mock)', 'Finnhub (Mock)', 'IEX Cloud (Mock)', 'Mock (Fallback)']
  },
  lastUpdate: {
    type: Date,
    required: true,
    index: true
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  }
}, {
  timestamps: true
});

// Indexes for better performance
goldPriceSchema.index({ symbol: 1, timestamp: -1 });
goldPriceSchema.index({ lastUpdate: -1 });
goldPriceSchema.index({ source: 1, timestamp: -1 });

// Static methods
goldPriceSchema.statics.getLatestPrice = function(symbol) {
  return this.findOne({ symbol }).sort({ timestamp: -1 });
};

goldPriceSchema.statics.getPriceHistory = function(symbol, days = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  return this.find({
    symbol,
    timestamp: { $gte: startDate }
  }).sort({ timestamp: -1 });
};

goldPriceSchema.statics.getPriceBySource = function(source, limit = 100) {
  return this.find({ source }).sort({ timestamp: -1 }).limit(limit);
};

// Instance methods
goldPriceSchema.methods.toJSON = function() {
  const obj = this.toObject();
  delete obj.__v;
  return obj;
};

// Pre-save middleware
goldPriceSchema.pre('save', function(next) {
  if (this.lastUpdate > new Date()) {
    this.lastUpdate = new Date();
  }
  next();
});

module.exports = mongoose.model('GoldPrice', goldPriceSchema);

const mongoose = require('mongoose');

// Historical Data Schema
const historicalDataSchema = new mongoose.Schema({
  symbol: {
    type: String,
    required: true,
    enum: ['GC', 'XAUUSD', 'GOLD', 'GLD'],
    index: true
  },
  date: {
    type: Date,
    required: true,
    index: true
  },
  open: {
    type: Number,
    required: true,
    min: 0
  },
  high: {
    type: Number,
    required: true,
    min: 0
  },
  low: {
    type: Number,
    required: true,
    min: 0
  },
  close: {
    type: Number,
    required: true,
    min: 0
  },
  volume: {
    type: Number,
    min: 0,
    default: 0
  },
  source: {
    type: String,
    required: true,
    enum: ['Alpha Vantage', 'Finnhub', 'IEX Cloud', 'Quandl']
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  }
}, {
  timestamps: true
});

// Compound indexes
historicalDataSchema.index({ symbol: 1, date: -1 });
historicalDataSchema.index({ date: -1 });
historicalDataSchema.index({ source: 1, date: -1 });

// Static methods
historicalDataSchema.statics.getHistoricalData = function(symbol, startDate, endDate) {
  const query = { symbol };
  
  if (startDate && endDate) {
    query.date = { $gte: startDate, $lte: endDate };
  } else if (startDate) {
    query.date = { $gte: startDate };
  } else if (endDate) {
    query.date = { $lte: endDate };
  }
  
  return this.find(query).sort({ date: -1 });
};

historicalDataSchema.statics.getLatestData = function(symbol, limit = 1) {
  return this.find({ symbol }).sort({ date: -1 }).limit(limit);
};

historicalDataSchema.statics.getDataByDateRange = function(symbol, days) {
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  return this.find({
    symbol,
    date: { $gte: startDate, $lte: endDate }
  }).sort({ date: -1 });
};

// Instance methods
historicalDataSchema.methods.calculateChange = function(previousClose) {
  if (!previousClose) return 0;
  return ((this.close - previousClose) / previousClose) * 100;
};

historicalDataSchema.methods.toJSON = function() {
  const obj = this.toObject();
  delete obj.__v;
  return obj;
};

// Pre-save middleware
historicalDataSchema.pre('save', function(next) {
  if (this.high < this.low) {
    const temp = this.high;
    this.high = this.low;
    this.low = temp;
  }
  
  this.high = Math.max(this.high, this.open, this.close);
  this.low = Math.min(this.low, this.open, this.close);
  
  next();
});

module.exports = mongoose.model('HistoricalData', historicalDataSchema);

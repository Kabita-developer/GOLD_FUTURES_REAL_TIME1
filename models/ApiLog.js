const mongoose = require('mongoose');

// API Log Schema for tracking requests and responses
const apiLogSchema = new mongoose.Schema({
  method: {
    type: String,
    required: true,
    enum: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH']
  },
  endpoint: {
    type: String,
    required: true
  },
  ip: {
    type: String,
    required: true
  },
  userAgent: {
    type: String
  },
  requestBody: {
    type: mongoose.Schema.Types.Mixed
  },
  queryParams: {
    type: mongoose.Schema.Types.Mixed
  },
  responseStatus: {
    type: Number,
    required: true
  },
  responseTime: {
    type: Number,
    required: true
  },
  responseBody: {
    type: mongoose.Schema.Types.Mixed
  },
  error: {
    type: String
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
apiLogSchema.index({ timestamp: -1 });
apiLogSchema.index({ endpoint: 1, timestamp: -1 });
apiLogSchema.index({ ip: 1, timestamp: -1 });
apiLogSchema.index({ responseStatus: 1, timestamp: -1 });

// Static methods
apiLogSchema.statics.logRequest = function(logData) {
  return this.create(logData);
};

apiLogSchema.statics.getLogsByEndpoint = function(endpoint, limit = 100) {
  return this.find({ endpoint }).sort({ timestamp: -1 }).limit(limit);
};

apiLogSchema.statics.getLogsByIP = function(ip, limit = 100) {
  return this.find({ ip }).sort({ timestamp: -1 }).limit(limit);
};

apiLogSchema.statics.getErrorLogs = function(limit = 100) {
  return this.find({ 
    responseStatus: { $gte: 400 } 
  }).sort({ timestamp: -1 }).limit(limit);
};

// Instance methods
apiLogSchema.methods.isError = function() {
  return this.responseStatus >= 400;
};

apiLogSchema.methods.isSlow = function(threshold = 1000) {
  return this.responseTime > threshold;
};

apiLogSchema.methods.toJSON = function() {
  const obj = this.toObject();
  delete obj.__v;
  return obj;
};

module.exports = mongoose.model('ApiLog', apiLogSchema);

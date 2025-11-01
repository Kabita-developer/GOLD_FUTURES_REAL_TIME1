// Main routes index
const express = require('express');
const router = express.Router();
const goldRoutes = require('./goldRoutes');

// API version prefix
const API_VERSION = process.env.API_VERSION || 'v1';

// Mount routes
router.use(`/api/${API_VERSION}/gold`, goldRoutes);

// Root endpoint
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Gold Futures Real-time API',
    version: API_VERSION,
    endpoints: {
      health: `/api/${API_VERSION}/gold/health`,
      current: `/api/${API_VERSION}/gold/current`,
      symbols: `/api/${API_VERSION}/gold/symbols`,
      historical: `/api/${API_VERSION}/gold/historical/:symbol`,
      simpleCurrent: '/api/v1/gold/current',
      documentation: '/api-docs'
    },
    timestamp: new Date().toISOString()
  });
});

module.exports = router;

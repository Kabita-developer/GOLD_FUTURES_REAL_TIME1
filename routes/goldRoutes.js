// Gold routes
const express = require('express');
const router = express.Router();
const goldController = require('../controllers/goldController');
const healthController = require('../controllers/healthController');
const {
  validateQuerySymbol,
  validateDays,
  validateDateRange,
  validatePagination,
  validateSource,
  handleValidationErrors
} = require('../middleware/validation');

// Health routes
router.get('/health', healthController.getHealth);
router.get('/health/detailed', healthController.getDetailedHealth);
router.get('/health/api', healthController.getApiStatus);

// Gold price routes
router.get('/current', 
  validateQuerySymbol,
  validateSource,
  handleValidationErrors,
  goldController.getCurrentPrice
);

router.get('/:symbol', 
  validateQuerySymbol,
  handleValidationErrors,
  goldController.getPriceBySymbol
);

// Historical data routes
router.get('/historical/:symbol', 
  validateDays,
  validateDateRange,
  handleValidationErrors,
  goldController.getHistoricalData
);

// Database routes
router.get('/db/:symbol', 
  validateQuerySymbol,
  validatePagination,
  handleValidationErrors,
  goldController.getPriceFromDB
);

router.get('/db/historical/:symbol', 
  validateDays,
  validateDateRange,
  handleValidationErrors,
  goldController.getHistoricalDataFromDB
);

// Statistics routes
router.get('/stats/:symbol', 
  validateDays,
  handleValidationErrors,
  goldController.getPriceStatistics
);

// Utility routes
router.get('/symbols', goldController.getSymbols);
router.delete('/cache', goldController.clearCache);

module.exports = router;

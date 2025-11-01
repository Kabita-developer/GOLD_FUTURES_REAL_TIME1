const express = require('express');
const router = express.Router();
const goldController = require('../controllers/goldController');

router.get('/current', goldController.getCurrentPrice);

module.exports = router;

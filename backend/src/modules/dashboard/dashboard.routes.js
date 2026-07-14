const express = require('express');
const router = express.Router();
const dashboardController = require('./dashboard.controller');
const { protect } = require('../../middlewares/auth.middleware');

router.get('/', protect, dashboardController.getStats);

module.exports = router;

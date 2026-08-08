const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { verifyToken, verifyRole } = require('../middleware/auth');

// Get Analytics (Admin only)
router.get('/', verifyToken, verifyRole(['Admin']), analyticsController.getAnalytics);

module.exports = router;

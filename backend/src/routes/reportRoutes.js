const express = require('express');
const reportController = require('../controllers/reportController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.get(
  '/analytics',
  authenticateToken,
  authorizeRoles('super_admin', 'hr_admin', 'admin'),
  reportController.getAnalyticsReport
);

module.exports = router;

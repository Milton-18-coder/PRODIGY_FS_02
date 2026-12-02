const express = require('express');
const dashboardController = require('../controllers/dashboardController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.get(
  '/stats',
  authenticateToken,
  authorizeRoles('super_admin', 'hr_admin', 'admin'),
  dashboardController.getDashboardStats
);

module.exports = router;

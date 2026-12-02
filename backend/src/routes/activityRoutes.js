const express = require('express');
const activityController = require('../controllers/activityController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.get(
  '/',
  authenticateToken,
  authorizeRoles('super_admin', 'hr_admin', 'admin'),
  activityController.listActivityLogs
);

module.exports = router;

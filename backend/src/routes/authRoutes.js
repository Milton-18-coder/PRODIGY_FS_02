const express = require('express');
const rateLimit = require('express-rate-limit');
const authController = require('../controllers/authController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many login attempts. Please wait a few minutes and try again.',
  },
});

router.post('/login', loginLimiter, authController.login);
router.post('/logout', authenticateToken, authController.logout);
router.get('/me', authenticateToken, authController.getMe);
router.put('/profile', authenticateToken, authController.updateProfile);
router.put('/password', authenticateToken, authController.changePassword);
router.patch('/theme', authenticateToken, authController.updateTheme);

router.get(
  '/admins',
  authenticateToken,
  authorizeRoles('super_admin'),
  authController.listAdmins
);
router.post(
  '/admins',
  authenticateToken,
  authorizeRoles('super_admin'),
  authController.createAdmin
);

module.exports = router;

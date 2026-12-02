const express = require('express');
const employeeController = require('../controllers/employeeController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { uploadProfilePhoto } = require('../middleware/upload');

const router = express.Router();

const ADMIN_ROLES = ['super_admin', 'hr_admin', 'admin'];

router.use(authenticateToken, authorizeRoles(...ADMIN_ROLES));

router.get('/export/csv', employeeController.exportEmployeesCsv);
router.get('/', employeeController.listEmployees);
router.get('/:id', employeeController.getEmployeeById);
router.post('/', uploadProfilePhoto.single('profile_photo'), employeeController.createEmployee);
router.put('/:id', uploadProfilePhoto.single('profile_photo'), employeeController.updateEmployee);
router.delete('/:id', employeeController.deleteEmployee);

module.exports = router;

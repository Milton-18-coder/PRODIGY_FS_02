const express = require('express');
const departmentController = require('../controllers/departmentController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

const ADMIN_ROLES = ['super_admin', 'hr_admin', 'admin'];

router.use(authenticateToken, authorizeRoles(...ADMIN_ROLES));

router.get('/', departmentController.listDepartments);
router.get('/:id', departmentController.getDepartmentById);
router.post('/', departmentController.createDepartment);
router.put('/:id', departmentController.updateDepartment);
router.delete('/:id', departmentController.deleteDepartment);

module.exports = router;

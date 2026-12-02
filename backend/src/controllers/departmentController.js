const { pool } = require('../config/db');
const { validateDepartmentPayload } = require('../middleware/validate');
const { logActivity } = require('../utils/activityLogger');

async function listDepartments(_req, res, next) {
  try {
    const [rows] = await pool.execute(
      `SELECT
         d.id, d.name, d.code, d.description, d.manager_name, d.location,
         d.annual_budget, d.accent_color, d.created_at, d.updated_at,
         COUNT(e.id) AS employee_count,
         SUM(CASE WHEN e.status = 'Active' THEN 1 ELSE 0 END) AS active_count,
         COALESCE(AVG(e.salary), 0) AS average_salary,
         COALESCE(SUM(e.salary), 0) AS total_payroll
       FROM departments d
       LEFT JOIN employees e ON e.department_id = d.id
       GROUP BY d.id
       ORDER BY employee_count DESC, d.name ASC`
    );

    return res.json({
      success: true,
      data: rows.map((row) => ({
        ...row,
        employee_count: Number(row.employee_count) || 0,
        active_count: Number(row.active_count) || 0,
        average_salary: Number(Number(row.average_salary || 0).toFixed(2)),
        total_payroll: Number(Number(row.total_payroll || 0).toFixed(2)),
        annual_budget: Number(row.annual_budget || 0),
      })),
    });
  } catch (err) {
    return next(err);
  }
}

async function getDepartmentById(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid department ID.' });
    }

    const [rows] = await pool.execute(
      `SELECT
         d.*,
         COUNT(e.id) AS employee_count,
         SUM(CASE WHEN e.status = 'Active' THEN 1 ELSE 0 END) AS active_count,
         COALESCE(AVG(e.salary), 0) AS average_salary,
         COALESCE(SUM(e.salary), 0) AS total_payroll
       FROM departments d
       LEFT JOIN employees e ON e.department_id = d.id
       WHERE d.id = ?
       GROUP BY d.id`,
      [id]
    );

    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Department not found.' });
    }

    return res.json({
      success: true,
      data: rows[0],
    });
  } catch (err) {
    return next(err);
  }
}

async function createDepartment(req, res, next) {
  try {
    const { isValid, errors, data } = validateDepartmentPayload(req.body);
    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Please fix the highlighted validation errors.',
        errors,
      });
    }

    const [existing] = await pool.execute(
      'SELECT id, name, code FROM departments WHERE name = ? OR code = ? LIMIT 1',
      [data.name, data.code]
    );
    if (existing.length > 0) {
      const dupErrors = {};
      if (existing[0].name.toLowerCase() === data.name.toLowerCase()) {
        dupErrors.name = 'Department name already exists.';
      }
      if (existing[0].code.toUpperCase() === data.code) {
        dupErrors.code = 'Department code already exists.';
      }
      return res.status(409).json({
        success: false,
        message: 'Department name or code already exists.',
        errors: dupErrors,
      });
    }

    const [result] = await pool.execute(
      `INSERT INTO departments (name, code, description, manager_name, location, annual_budget, accent_color)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        data.name,
        data.code,
        data.description,
        data.manager_name,
        data.location,
        data.annual_budget,
        data.accent_color,
      ]
    );

    await logActivity({
      adminId: req.admin.id,
      adminName: req.admin.name,
      action: 'CREATE',
      entityType: 'department',
      entityId: result.insertId,
      entityLabel: `${data.name} (${data.code})`,
      description: `Created department ${data.name} (${data.code}).`,
    });

    const [created] = await pool.execute('SELECT * FROM departments WHERE id = ?', [
      result.insertId,
    ]);

    return res.status(201).json({
      success: true,
      message: `Department "${data.name}" created successfully.`,
      data: {
        ...created[0],
        employee_count: 0,
        active_count: 0,
        average_salary: 0,
        total_payroll: 0,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function updateDepartment(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid department ID.' });
    }

    const [currentRows] = await pool.execute('SELECT * FROM departments WHERE id = ? LIMIT 1', [
      id,
    ]);
    if (!currentRows.length) {
      return res.status(404).json({ success: false, message: 'Department not found.' });
    }

    const { isValid, errors, data } = validateDepartmentPayload(req.body);
    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Please fix the highlighted validation errors.',
        errors,
      });
    }

    const [existing] = await pool.execute(
      'SELECT id, name, code FROM departments WHERE (name = ? OR code = ?) AND id <> ? LIMIT 1',
      [data.name, data.code, id]
    );
    if (existing.length > 0) {
      const dupErrors = {};
      if (existing[0].name.toLowerCase() === data.name.toLowerCase()) {
        dupErrors.name = 'Department name already exists.';
      }
      if (existing[0].code.toUpperCase() === data.code) {
        dupErrors.code = 'Department code already exists.';
      }
      return res.status(409).json({
        success: false,
        message: 'Department name or code already exists.',
        errors: dupErrors,
      });
    }

    await pool.execute(
      `UPDATE departments
       SET name = ?, code = ?, description = ?, manager_name = ?, location = ?,
           annual_budget = ?, accent_color = ?
       WHERE id = ?`,
      [
        data.name,
        data.code,
        data.description,
        data.manager_name,
        data.location,
        data.annual_budget,
        data.accent_color,
        id,
      ]
    );

    await logActivity({
      adminId: req.admin.id,
      adminName: req.admin.name,
      action: 'UPDATE',
      entityType: 'department',
      entityId: id,
      entityLabel: `${data.name} (${data.code})`,
      description: `Updated department ${data.name} (${data.code}).`,
    });

    const [updated] = await pool.execute('SELECT * FROM departments WHERE id = ?', [id]);

    return res.json({
      success: true,
      message: `Department "${data.name}" updated successfully.`,
      data: updated[0],
    });
  } catch (err) {
    return next(err);
  }
}

async function deleteDepartment(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid department ID.' });
    }

    const [deptRows] = await pool.execute('SELECT * FROM departments WHERE id = ? LIMIT 1', [
      id,
    ]);
    if (!deptRows.length) {
      return res.status(404).json({ success: false, message: 'Department not found.' });
    }

    const [empCountRows] = await pool.execute(
      'SELECT COUNT(*) AS count FROM employees WHERE department_id = ?',
      [id]
    );
    if (empCountRows[0].count > 0) {
      return res.status(409).json({
        success: false,
        message: `Cannot delete "${deptRows[0].name}" while ${empCountRows[0].count} employee(s) are assigned to it. Reassign them first.`,
      });
    }

    await pool.execute('DELETE FROM departments WHERE id = ?', [id]);

    await logActivity({
      adminId: req.admin.id,
      adminName: req.admin.name,
      action: 'DELETE',
      entityType: 'department',
      entityId: id,
      entityLabel: `${deptRows[0].name} (${deptRows[0].code})`,
      description: `Deleted empty department ${deptRows[0].name} (${deptRows[0].code}).`,
    });

    return res.json({
      success: true,
      message: `Department "${deptRows[0].name}" deleted successfully.`,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listDepartments,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment,
};

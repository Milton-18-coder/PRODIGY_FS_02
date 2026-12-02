const fs = require('fs');
const path = require('path');
const { pool } = require('../config/db');
const { validateEmployeePayload } = require('../middleware/validate');
const { generateNextEmployeeId } = require('../utils/idGenerator');
const { logActivity } = require('../utils/activityLogger');
const { buildCsv } = require('../utils/csvExport');

const ALLOWED_SORT_COLUMNS = new Map([
  ['created_at', 'e.created_at'],
  ['full_name', 'e.full_name'],
  ['employee_id', 'e.employee_id'],
  ['joining_date', 'e.joining_date'],
  ['salary', 'e.salary'],
  ['department', 'd.name'],
  ['status', 'e.status'],
]);

function buildEmployeeFilterWhere(query) {
  const conditions = [];
  const params = [];

  if (query.search && String(query.search).trim()) {
    const term = `%${String(query.search).trim()}%`;
    conditions.push(
      '(e.full_name LIKE ? OR e.employee_id LIKE ? OR e.email LIKE ? OR e.designation LIKE ? OR e.phone LIKE ?)'
    );
    params.push(term, term, term, term, term);
  }

  if (query.department_id && String(query.department_id).trim() !== '' && query.department_id !== 'all') {
    const deptId = Number(query.department_id);
    if (Number.isInteger(deptId) && deptId > 0) {
      conditions.push('e.department_id = ?');
      params.push(deptId);
    }
  }

  if (query.status && query.status !== 'all') {
    conditions.push('e.status = ?');
    params.push(String(query.status));
  }

  if (query.employment_type && query.employment_type !== 'all') {
    conditions.push('e.employment_type = ?');
    params.push(String(query.employment_type));
  }

  if (query.gender && query.gender !== 'all') {
    conditions.push('e.gender = ?');
    params.push(String(query.gender));
  }

  if (query.min_salary !== undefined && query.min_salary !== '') {
    const minSal = Number(query.min_salary);
    if (Number.isFinite(minSal)) {
      conditions.push('e.salary >= ?');
      params.push(minSal);
    }
  }

  if (query.max_salary !== undefined && query.max_salary !== '') {
    const maxSal = Number(query.max_salary);
    if (Number.isFinite(maxSal)) {
      conditions.push('e.salary <= ?');
      params.push(maxSal);
    }
  }

  if (query.joined_from && /^\d{4}-\d{2}-\d{2}$/.test(query.joined_from)) {
    conditions.push('e.joining_date >= ?');
    params.push(query.joined_from);
  }

  if (query.joined_to && /^\d{4}-\d{2}-\d{2}$/.test(query.joined_to)) {
    conditions.push('e.joining_date <= ?');
    params.push(query.joined_to);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  return { whereClause, params };
}

function removeUploadedFileIfLocal(photoPath) {
  if (!photoPath || !photoPath.startsWith('/uploads/')) return;
  const filename = path.basename(photoPath);
  const fullPath = path.resolve(__dirname, '../../uploads', filename);
  fs.unlink(fullPath, () => {});
}

async function listEmployees(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const offset = (page - 1) * limit;

    const sortKey = ALLOWED_SORT_COLUMNS.get(req.query.sort_by) || 'e.created_at';
    const sortDir = String(req.query.sort_order).toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    const { whereClause, params } = buildEmployeeFilterWhere(req.query);

    const [countRows] = await pool.execute(
      `SELECT COUNT(*) AS total
       FROM employees e
       INNER JOIN departments d ON d.id = e.department_id
       ${whereClause}`,
      params
    );
    const total = countRows[0].total;

    const [rows] = await pool.execute(
      `SELECT
         e.id, e.employee_id, e.full_name, e.email, e.phone, e.gender,
         e.date_of_birth, e.profile_photo, e.department_id,
         d.name AS department_name, d.code AS department_code, d.accent_color AS department_color,
         e.designation, e.joining_date, e.employment_type, e.salary, e.address,
         e.status, e.created_at, e.updated_at
       FROM employees e
       INNER JOIN departments d ON d.id = e.department_id
       ${whereClause}
       ORDER BY ${sortKey} ${sortDir}, e.id DESC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    return res.json({
      success: true,
      data: {
        employees: rows,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.max(1, Math.ceil(total / limit)),
        },
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function getEmployeeById(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid employee ID.',
      });
    }

    const [rows] = await pool.execute(
      `SELECT
         e.id, e.employee_id, e.full_name, e.email, e.phone, e.gender,
         e.date_of_birth, e.profile_photo, e.department_id,
         d.name AS department_name, d.code AS department_code, d.accent_color AS department_color,
         d.manager_name AS department_manager, d.location AS department_location,
         e.designation, e.joining_date, e.employment_type, e.salary, e.address,
         e.status, e.created_at, e.updated_at
       FROM employees e
       INNER JOIN departments d ON d.id = e.department_id
       WHERE e.id = ?
       LIMIT 1`,
      [id]
    );

    if (!rows.length) {
      return res.status(404).json({
        success: false,
        message: 'Employee record not found.',
      });
    }

    const [activities] = await pool.execute(
      `SELECT id, admin_name, action, description, created_at
       FROM activity_logs
       WHERE entity_type = 'employee' AND entity_id = ?
       ORDER BY created_at DESC
       LIMIT 15`,
      [String(id)]
    );

    return res.json({
      success: true,
      data: {
        employee: rows[0],
        activities,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function createEmployee(req, res, next) {
  let conn;
  try {
    const { isValid, errors, data } = validateEmployeePayload(req.body);
    if (!isValid) {
      if (req.file) removeUploadedFileIfLocal(`/uploads/${req.file.filename}`);
      return res.status(400).json({
        success: false,
        message: 'Please fix the highlighted validation errors.',
        errors,
      });
    }

    const profilePhoto = req.file
      ? `/uploads/${req.file.filename}`
      : data.profile_photo || null;

    conn = await pool.getConnection();
    await conn.beginTransaction();

    // Verify department exists
    const [deptRows] = await conn.execute(
      'SELECT id, name FROM departments WHERE id = ? LIMIT 1',
      [data.department_id]
    );
    if (!deptRows.length) {
      await conn.rollback();
      if (req.file) removeUploadedFileIfLocal(profilePhoto);
      return res.status(400).json({
        success: false,
        message: 'Selected department does not exist.',
        errors: { department_id: 'Selected department was not found.' },
      });
    }

    // Check email uniqueness
    const [existingEmail] = await conn.execute(
      'SELECT id FROM employees WHERE email = ? LIMIT 1',
      [data.email]
    );
    if (existingEmail.length > 0) {
      await conn.rollback();
      if (req.file) removeUploadedFileIfLocal(profilePhoto);
      return res.status(409).json({
        success: false,
        message: 'An employee with this email address already exists.',
        errors: { email: 'Email address must be unique.' },
      });
    }

    const generatedCode = await generateNextEmployeeId(conn);

    const [insertResult] = await conn.execute(
      `INSERT INTO employees
        (employee_id, full_name, email, phone, gender, date_of_birth, profile_photo,
         department_id, designation, joining_date, employment_type, salary, address, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        generatedCode,
        data.full_name,
        data.email,
        data.phone,
        data.gender,
        data.date_of_birth,
        profilePhoto,
        data.department_id,
        data.designation,
        data.joining_date,
        data.employment_type,
        data.salary,
        data.address,
        data.status || 'Active',
      ]
    );

    await logActivity({
      adminId: req.admin.id,
      adminName: req.admin.name,
      action: 'CREATE',
      entityType: 'employee',
      entityId: insertResult.insertId,
      entityLabel: `${data.full_name} (${generatedCode})`,
      description: `Onboarded ${data.full_name} (${generatedCode}) as ${data.designation} in ${deptRows[0].name}.`,
      metadata: {
        employee_id: generatedCode,
        department: deptRows[0].name,
        employment_type: data.employment_type,
      },
      connection: conn,
    });

    await conn.commit();

    const [createdRows] = await pool.execute(
      `SELECT
         e.*, d.name AS department_name, d.code AS department_code, d.accent_color AS department_color
       FROM employees e
       INNER JOIN departments d ON d.id = e.department_id
       WHERE e.id = ? LIMIT 1`,
      [insertResult.insertId]
    );

    return res.status(201).json({
      success: true,
      message: `Employee ${data.full_name} (${generatedCode}) created successfully.`,
      data: createdRows[0],
    });
  } catch (err) {
    if (conn) {
      try {
        await conn.rollback();
      } catch (_) {}
    }
    if (req.file) removeUploadedFileIfLocal(`/uploads/${req.file.filename}`);
    return next(err);
  } finally {
    if (conn) conn.release();
  }
}

async function updateEmployee(req, res, next) {
  let conn;
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      if (req.file) removeUploadedFileIfLocal(`/uploads/${req.file.filename}`);
      return res.status(400).json({ success: false, message: 'Invalid employee ID.' });
    }

    const { isValid, errors, data } = validateEmployeePayload(req.body);
    if (!isValid) {
      if (req.file) removeUploadedFileIfLocal(`/uploads/${req.file.filename}`);
      return res.status(400).json({
        success: false,
        message: 'Please fix the highlighted validation errors.',
        errors,
      });
    }

    conn = await pool.getConnection();
    await conn.beginTransaction();

    const [existingRows] = await conn.execute(
      'SELECT * FROM employees WHERE id = ? LIMIT 1',
      [id]
    );
    if (!existingRows.length) {
      await conn.rollback();
      if (req.file) removeUploadedFileIfLocal(`/uploads/${req.file.filename}`);
      return res.status(404).json({
        success: false,
        message: 'Employee record not found.',
      });
    }
    const existingEmployee = existingRows[0];

    // Check department
    const [deptRows] = await conn.execute(
      'SELECT id, name FROM departments WHERE id = ? LIMIT 1',
      [data.department_id]
    );
    if (!deptRows.length) {
      await conn.rollback();
      if (req.file) removeUploadedFileIfLocal(`/uploads/${req.file.filename}`);
      return res.status(400).json({
        success: false,
        message: 'Selected department does not exist.',
        errors: { department_id: 'Selected department was not found.' },
      });
    }

    // Check email uniqueness excluding current employee
    const [duplicateEmail] = await conn.execute(
      'SELECT id FROM employees WHERE email = ? AND id <> ? LIMIT 1',
      [data.email, id]
    );
    if (duplicateEmail.length > 0) {
      await conn.rollback();
      if (req.file) removeUploadedFileIfLocal(`/uploads/${req.file.filename}`);
      return res.status(409).json({
        success: false,
        message: 'Email address is already assigned to another employee.',
        errors: { email: 'Email address must be unique.' },
      });
    }

    let nextPhoto = existingEmployee.profile_photo;
    if (req.file) {
      nextPhoto = `/uploads/${req.file.filename}`;
    } else if (req.body.remove_photo === 'true' || req.body.remove_photo === true) {
      nextPhoto = null;
    } else if (data.profile_photo !== undefined) {
      nextPhoto = data.profile_photo;
    }

    await conn.execute(
      `UPDATE employees
       SET full_name = ?, email = ?, phone = ?, gender = ?, date_of_birth = ?,
           profile_photo = ?, department_id = ?, designation = ?, joining_date = ?,
           employment_type = ?, salary = ?, address = ?, status = ?
       WHERE id = ?`,
      [
        data.full_name,
        data.email,
        data.phone,
        data.gender,
        data.date_of_birth,
        nextPhoto,
        data.department_id,
        data.designation,
        data.joining_date,
        data.employment_type,
        data.salary,
        data.address,
        data.status || existingEmployee.status,
        id,
      ]
    );

    const changedFields = [];
    if (existingEmployee.full_name !== data.full_name) changedFields.push('name');
    if (existingEmployee.designation !== data.designation) changedFields.push('designation');
    if (existingEmployee.department_id !== data.department_id) changedFields.push('department');
    if (Number(existingEmployee.salary) !== Number(data.salary)) changedFields.push('salary');
    if (existingEmployee.status !== (data.status || existingEmployee.status)) changedFields.push('status');
    if (existingEmployee.employment_type !== data.employment_type) changedFields.push('employment type');

    const changeSummary = changedFields.length
      ? `Updated ${changedFields.join(', ')} for ${data.full_name} (${existingEmployee.employee_id}).`
      : `Updated profile details for ${data.full_name} (${existingEmployee.employee_id}).`;

    await logActivity({
      adminId: req.admin.id,
      adminName: req.admin.name,
      action: 'UPDATE',
      entityType: 'employee',
      entityId: id,
      entityLabel: `${data.full_name} (${existingEmployee.employee_id})`,
      description: changeSummary,
      metadata: { changedFields },
      connection: conn,
    });

    await conn.commit();

    // Clean up old local photo if replaced or removed
    if (
      existingEmployee.profile_photo &&
      existingEmployee.profile_photo !== nextPhoto
    ) {
      removeUploadedFileIfLocal(existingEmployee.profile_photo);
    }

    const [updatedRows] = await pool.execute(
      `SELECT
         e.*, d.name AS department_name, d.code AS department_code, d.accent_color AS department_color
       FROM employees e
       INNER JOIN departments d ON d.id = e.department_id
       WHERE e.id = ? LIMIT 1`,
      [id]
    );

    return res.json({
      success: true,
      message: `Employee ${data.full_name} updated successfully.`,
      data: updatedRows[0],
    });
  } catch (err) {
    if (conn) {
      try {
        await conn.rollback();
      } catch (_) {}
    }
    if (req.file) removeUploadedFileIfLocal(`/uploads/${req.file.filename}`);
    return next(err);
  } finally {
    if (conn) conn.release();
  }
}

async function deleteEmployee(req, res, next) {
  let conn;
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid employee ID.' });
    }

    conn = await pool.getConnection();
    await conn.beginTransaction();

    const [rows] = await conn.execute(
      `SELECT e.*, d.name AS department_name
       FROM employees e
       LEFT JOIN departments d ON d.id = e.department_id
       WHERE e.id = ? LIMIT 1`,
      [id]
    );

    if (!rows.length) {
      await conn.rollback();
      return res.status(404).json({
        success: false,
        message: 'Employee record not found.',
      });
    }

    const employee = rows[0];

    await conn.execute('DELETE FROM employees WHERE id = ?', [id]);

    await logActivity({
      adminId: req.admin.id,
      adminName: req.admin.name,
      action: 'DELETE',
      entityType: 'employee',
      entityId: id,
      entityLabel: `${employee.full_name} (${employee.employee_id})`,
      description: `Removed employee record ${employee.full_name} (${employee.employee_id}) from ${employee.department_name || 'organization'}.`,
      metadata: {
        employee_id: employee.employee_id,
        email: employee.email,
        designation: employee.designation,
      },
      connection: conn,
    });

    await conn.commit();

    removeUploadedFileIfLocal(employee.profile_photo);

    return res.json({
      success: true,
      message: `Employee ${employee.full_name} (${employee.employee_id}) deleted successfully.`,
    });
  } catch (err) {
    if (conn) {
      try {
        await conn.rollback();
      } catch (_) {}
    }
    return next(err);
  } finally {
    if (conn) conn.release();
  }
}

async function exportEmployeesCsv(req, res, next) {
  try {
    const { whereClause, params } = buildEmployeeFilterWhere(req.query);

    const [rows] = await pool.execute(
      `SELECT
         e.employee_id, e.full_name, e.email, e.phone, e.gender,
         e.date_of_birth, d.name AS department_name, e.designation,
         e.joining_date, e.employment_type, e.salary, e.status, e.address
       FROM employees e
       INNER JOIN departments d ON d.id = e.department_id
       ${whereClause}
       ORDER BY e.employee_id ASC`,
      params
    );

    const headers = [
      { key: 'employee_id', label: 'Employee ID' },
      { key: 'full_name', label: 'Full Name' },
      { key: 'email', label: 'Email' },
      { key: 'phone', label: 'Phone' },
      { key: 'gender', label: 'Gender' },
      { key: 'date_of_birth', label: 'Date of Birth' },
      { key: 'department_name', label: 'Department' },
      { key: 'designation', label: 'Designation' },
      { key: 'joining_date', label: 'Joining Date' },
      { key: 'employment_type', label: 'Employment Type' },
      { key: 'salary', label: 'Annual Salary (INR)' },
      { key: 'status', label: 'Status' },
      { key: 'address', label: 'Address' },
    ];

    const csv = buildCsv(headers, rows);
    const dateStamp = new Date().toISOString().slice(0, 10);

    await logActivity({
      adminId: req.admin.id,
      adminName: req.admin.name,
      action: 'EXPORT',
      entityType: 'employee',
      entityLabel: 'CSV Export',
      description: `Exported ${rows.length} employee record(s) to CSV.`,
      metadata: { count: rows.length },
    });

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="stratahr_employees_${dateStamp}.csv"`
    );
    return res.send(csv);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  exportEmployeesCsv,
};

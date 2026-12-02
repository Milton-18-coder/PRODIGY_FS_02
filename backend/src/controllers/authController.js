const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config/env');
const { pool } = require('../config/db');
const {
  validateLoginPayload,
  validateAdminCreatePayload,
  sanitizeString,
  EMAIL_REGEX,
} = require('../middleware/validate');
const { logActivity } = require('../utils/activityLogger');

function signToken(admin) {
  return jwt.sign(
    { id: admin.id, email: admin.email, role: admin.role },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );
}

async function login(req, res, next) {
  try {
    const { isValid, errors, data } = validateLoginPayload(req.body);
    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Please provide valid login credentials.',
        errors,
      });
    }

    const [rows] = await pool.execute(
      `SELECT id, name, email, password_hash, role, job_title, avatar_url, theme_preference, is_active
       FROM admins
       WHERE email = ?
       LIMIT 1`,
      [data.email]
    );

    if (!rows.length) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email address or password.',
      });
    }

    const admin = rows[0];
    if (!admin.is_active) {
      return res.status(403).json({
        success: false,
        message: 'This administrator account has been deactivated.',
      });
    }

    const isPasswordMatch = await bcrypt.compare(data.password, admin.password_hash);
    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email address or password.',
      });
    }

    await pool.execute('UPDATE admins SET last_login_at = NOW() WHERE id = ?', [admin.id]);

    const token = signToken(admin);

    await logActivity({
      adminId: admin.id,
      adminName: admin.name,
      action: 'LOGIN',
      entityType: 'admin',
      entityId: admin.id,
      entityLabel: admin.email,
      description: `${admin.name} signed in to the administrator console.`,
    });

    return res.json({
      success: true,
      message: 'Signed in successfully.',
      data: {
        token,
        admin: {
          id: admin.id,
          name: admin.name,
          email: admin.email,
          role: admin.role,
          job_title: admin.job_title,
          avatar_url: admin.avatar_url,
          theme_preference: admin.theme_preference,
        },
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function logout(req, res, next) {
  try {
    await logActivity({
      adminId: req.admin.id,
      adminName: req.admin.name,
      action: 'LOGOUT',
      entityType: 'admin',
      entityId: req.admin.id,
      entityLabel: req.admin.email,
      description: `${req.admin.name} signed out.`,
    });

    return res.json({
      success: true,
      message: 'Signed out successfully.',
    });
  } catch (err) {
    return next(err);
  }
}

async function getMe(req, res, next) {
  try {
    const [rows] = await pool.execute(
      `SELECT id, name, email, role, job_title, avatar_url, theme_preference, last_login_at, created_at
       FROM admins WHERE id = ? LIMIT 1`,
      [req.admin.id]
    );

    return res.json({
      success: true,
      data: rows[0],
    });
  } catch (err) {
    return next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    const name = sanitizeString(req.body.name);
    const email = sanitizeString(req.body.email).toLowerCase();
    const jobTitle = sanitizeString(req.body.job_title);

    const errors = {};
    if (!name || name.length < 2 || name.length > 100) {
      errors.name = 'Name must be between 2 and 100 characters.';
    }
    if (!email || !EMAIL_REGEX.test(email)) {
      errors.email = 'Please enter a valid email address.';
    }
    if (jobTitle && jobTitle.length > 100) {
      errors.job_title = 'Job title must not exceed 100 characters.';
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed.',
        errors,
      });
    }

    const [existing] = await pool.execute(
      'SELECT id FROM admins WHERE email = ? AND id <> ? LIMIT 1',
      [email, req.admin.id]
    );
    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Email address is already in use by another administrator.',
        errors: { email: 'Email address is already taken.' },
      });
    }

    await pool.execute(
      'UPDATE admins SET name = ?, email = ?, job_title = ? WHERE id = ?',
      [name, email, jobTitle || req.admin.job_title, req.admin.id]
    );

    const [updatedRows] = await pool.execute(
      `SELECT id, name, email, role, job_title, avatar_url, theme_preference, last_login_at, created_at
       FROM admins WHERE id = ? LIMIT 1`,
      [req.admin.id]
    );

    await logActivity({
      adminId: req.admin.id,
      adminName: name,
      action: 'UPDATE',
      entityType: 'admin',
      entityId: req.admin.id,
      entityLabel: email,
      description: `Updated administrator profile for ${name}.`,
    });

    return res.json({
      success: true,
      message: 'Profile updated successfully.',
      data: updatedRows[0],
    });
  } catch (err) {
    return next(err);
  }
}

async function changePassword(req, res, next) {
  try {
    const currentPassword = typeof req.body.current_password === 'string' ? req.body.current_password : '';
    const newPassword = typeof req.body.new_password === 'string' ? req.body.new_password : '';

    const errors = {};
    if (!currentPassword) {
      errors.current_password = 'Current password is required.';
    }
    if (!newPassword || newPassword.length < 8) {
      errors.new_password = 'New password must be at least 8 characters long.';
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed.',
        errors,
      });
    }

    const [rows] = await pool.execute(
      'SELECT password_hash FROM admins WHERE id = ? LIMIT 1',
      [req.admin.id]
    );

    const matches = await bcrypt.compare(currentPassword, rows[0].password_hash);
    if (!matches) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect.',
        errors: { current_password: 'Current password does not match.' },
      });
    }

    const hashed = await bcrypt.hash(newPassword, 12);
    await pool.execute('UPDATE admins SET password_hash = ? WHERE id = ?', [
      hashed,
      req.admin.id,
    ]);

    await logActivity({
      adminId: req.admin.id,
      adminName: req.admin.name,
      action: 'UPDATE',
      entityType: 'admin',
      entityId: req.admin.id,
      entityLabel: req.admin.email,
      description: `${req.admin.name} updated their account password.`,
    });

    return res.json({
      success: true,
      message: 'Password changed successfully.',
    });
  } catch (err) {
    return next(err);
  }
}

async function updateTheme(req, res, next) {
  try {
    const theme = req.body.theme === 'dark' ? 'dark' : 'light';
    await pool.execute('UPDATE admins SET theme_preference = ? WHERE id = ?', [
      theme,
      req.admin.id,
    ]);

    return res.json({
      success: true,
      message: `Theme switched to ${theme} mode.`,
      data: { theme_preference: theme },
    });
  } catch (err) {
    return next(err);
  }
}

async function listAdmins(_req, res, next) {
  try {
    const [rows] = await pool.execute(
      `SELECT id, name, email, role, job_title, theme_preference, is_active, last_login_at, created_at
       FROM admins
       ORDER BY created_at ASC`
    );

    return res.json({
      success: true,
      data: rows,
    });
  } catch (err) {
    return next(err);
  }
}

async function createAdmin(req, res, next) {
  try {
    const { isValid, errors, data } = validateAdminCreatePayload(req.body);
    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed.',
        errors,
      });
    }

    const [existing] = await pool.execute(
      'SELECT id FROM admins WHERE email = ? LIMIT 1',
      [data.email]
    );
    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'An administrator with this email already exists.',
        errors: { email: 'Email already registered.' },
      });
    }

    const passwordHash = await bcrypt.hash(data.password, 12);
    const [result] = await pool.execute(
      `INSERT INTO admins (name, email, password_hash, role, job_title)
       VALUES (?, ?, ?, ?, ?)`,
      [data.name, data.email, passwordHash, data.role, data.job_title]
    );

    await logActivity({
      adminId: req.admin.id,
      adminName: req.admin.name,
      action: 'CREATE',
      entityType: 'admin',
      entityId: result.insertId,
      entityLabel: data.email,
      description: `Provisioned new ${data.role} account for ${data.name}.`,
    });

    return res.status(201).json({
      success: true,
      message: 'Administrator account created.',
      data: {
        id: result.insertId,
        name: data.name,
        email: data.email,
        role: data.role,
        job_title: data.job_title,
        is_active: 1,
      },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  login,
  logout,
  getMe,
  updateProfile,
  changePassword,
  updateTheme,
  listAdmins,
  createAdmin,
};

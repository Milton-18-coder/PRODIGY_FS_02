const { pool } = require('../config/db');

async function listActivityLogs(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const offset = (page - 1) * limit;

    const conditions = [];
    const params = [];

    if (req.query.action && req.query.action !== 'all') {
      conditions.push('action = ?');
      params.push(String(req.query.action));
    }

    if (req.query.entity_type && req.query.entity_type !== 'all') {
      conditions.push('entity_type = ?');
      params.push(String(req.query.entity_type));
    }

    if (req.query.search && String(req.query.search).trim()) {
      const term = `%${String(req.query.search).trim()}%`;
      conditions.push('(description LIKE ? OR entity_label LIKE ? OR admin_name LIKE ?)');
      params.push(term, term, term);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const [[countRow]] = await pool.execute(
      `SELECT COUNT(*) AS total FROM activity_logs ${whereClause}`,
      params
    );

    const [rows] = await pool.execute(
      `SELECT id, admin_id, admin_name, action, entity_type, entity_id, entity_label, description, metadata, created_at
       FROM activity_logs
       ${whereClause}
       ORDER BY created_at DESC, id DESC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    return res.json({
      success: true,
      data: {
        logs: rows,
        pagination: {
          page,
          limit,
          total: Number(countRow.total) || 0,
          totalPages: Math.max(1, Math.ceil((Number(countRow.total) || 0) / limit)),
        },
      },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { listActivityLogs };

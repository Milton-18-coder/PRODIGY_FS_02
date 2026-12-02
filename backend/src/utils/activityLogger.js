const { pool } = require('../config/db');

async function logActivity({
  adminId = null,
  adminName = 'System',
  action,
  entityType,
  entityId = null,
  entityLabel = null,
  description,
  metadata = null,
  connection = null,
}) {
  try {
    const executor = connection || pool;
    await executor.execute(
      `INSERT INTO activity_logs
        (admin_id, admin_name, action, entity_type, entity_id, entity_label, description, metadata)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        adminId,
        adminName,
        action,
        entityType,
        entityId ? String(entityId) : null,
        entityLabel ? String(entityLabel).slice(0, 150) : null,
        String(description).slice(0, 500),
        metadata ? JSON.stringify(metadata) : null,
      ]
    );
  } catch (err) {
    // Activity logging should not crash the primary user action if DB log fails unexpectedly
    console.error('[ActivityLoggerError]', err.message);
  }
}

module.exports = { logActivity };

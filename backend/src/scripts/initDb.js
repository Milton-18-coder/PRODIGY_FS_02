const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const config = require('../config/env');

async function initDatabase() {
  const schemaPath = path.resolve(__dirname, '../../database/schema.sql');
  const seedPath = path.resolve(__dirname, '../../database/seed.sql');

  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  const seedSql = fs.readFileSync(seedPath, 'utf8');

  const connection = await mysql.createConnection({
    host: config.db.host,
    port: config.db.port,
    user: config.db.user,
    password: config.db.password,
    allowPublicKeyRetrieval: config.db.allowPublicKeyRetrieval,
    multipleStatements: true,
  });

  try {
    console.log('[DB Init] Executing schema.sql...');
    await connection.query(schemaSql);

    await connection.query(`USE \`${config.db.database}\``);

    console.log('[DB Init] Seeding default administrator accounts...');
    const superAdminHash = await bcrypt.hash('Admin@1234', 12);
    const hrAdminHash = await bcrypt.hash('HrAdmin@1234', 12);

    await connection.execute(
      `INSERT IGNORE INTO admins (name, email, password_hash, role, job_title, theme_preference)
       VALUES
       ('Sarah Jenkins', 'admin@stratahr.io', ?, 'super_admin', 'Chief People Officer', 'light'),
       ('Elena Vance', 'elena.vance@stratahr.io', ?, 'hr_admin', 'VP of Human Resources', 'light')`,
      [superAdminHash, hrAdminHash]
    );

    console.log('[DB Init] Executing seed.sql...');
    await connection.query(seedSql);

    const [[adminRow]] = await connection.query(
      'SELECT id, name FROM admins WHERE email = ? LIMIT 1',
      ['admin@stratahr.io']
    );

    const [[logCount]] = await connection.query('SELECT COUNT(*) AS count FROM activity_logs');
    if (logCount.count === 0 && adminRow) {
      await connection.execute(
        `INSERT INTO activity_logs (admin_id, admin_name, action, entity_type, entity_id, entity_label, description)
         VALUES
         (?, ?, 'CREATE', 'department', '1', 'Engineering (ENG)', 'Initialized core Engineering department.'),
         (?, ?, 'CREATE', 'employee', '1', 'Aarav Sharma (EMP-1001)', 'Onboarded Aarav Sharma (EMP-1001) as VP of Engineering in Engineering.'),
         (?, ?, 'CREATE', 'employee', '2', 'Aria Montgomery (EMP-1002)', 'Onboarded Aria Montgomery (EMP-1002) as Head of Product Design in Product & Design.'),
         (?, ?, 'CREATE', 'employee', '16', 'Nadia Haddad (EMP-1016)', 'Onboarded Nadia Haddad (EMP-1016) as Design Systems Architect in Product & Design.')`,
        [adminRow.id, adminRow.name, adminRow.id, adminRow.name, adminRow.id, adminRow.name, adminRow.id, adminRow.name]
      );
    }

    console.log('[DB Init] Database initialized and seeded successfully.');
  } finally {
    await connection.end();
  }
}

initDatabase().catch((err) => {
  console.error('[DB Init Error]', err.message);
  process.exit(1);
});

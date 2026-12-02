const app = require('./app');
const config = require('./config/env');
const { testConnection } = require('./config/db');

async function startServer() {
  try {
    await testConnection();
    console.log(`[Database] Connected to MySQL (${config.db.host}:${config.db.port}/${config.db.database})`);
  } catch (err) {
    console.error('[Database] Failed to connect to MySQL:', err.message);
    console.error('[Database] Verify backend/.env DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME and run `npm run db:init`.');
    process.exit(1);
  }

  app.listen(config.port, () => {
    console.log(`[Server] StrataHR API listening on http://localhost:${config.port}`);
  });
}

startServer();

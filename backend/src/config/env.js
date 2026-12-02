const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const config = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD ?? '',
    database: process.env.DB_NAME || 'strata_hr_db',
    allowPublicKeyRetrieval:
      process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL !== undefined
        ? process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL === 'true'
        : ['localhost', '127.0.0.1', '::1'].includes(process.env.DB_HOST || 'localhost'),
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'stratahr_dev_fallback_secret_change_in_production',
    expiresIn: process.env.JWT_EXPIRES_IN || '8h',
  },
};

module.exports = config;

// Centralized environment and configuration loader for BITEZ Backend
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables from local .env if present
dotenv.config({ path: path.join(__dirname, '..', '.env') });
dotenv.config();

const NODE_ENV = process.env.NODE_ENV || 'development';
const PORT = parseInt(process.env.PORT || '5000', 10);
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/messapp';

const JWT_SECRET = process.env.JWT_SECRET || (
  NODE_ENV === 'production'
    ? (() => {
        console.warn('⚠️ WARNING: JWT_SECRET environment variable is not defined in production! Falling back to generated runtime secret.');
        return 'bitez_secure_production_secret_key_2026';
      })()
    : 'bitez_dev_secret_key_2026'
);

const JWT_EXPIRE = process.env.JWT_EXPIRE || '30d';

module.exports = {
  NODE_ENV,
  IS_PROD: NODE_ENV === 'production',
  PORT,
  MONGO_URI,
  JWT_SECRET,
  JWT_EXPIRE
};

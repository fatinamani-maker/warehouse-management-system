import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config({ path: '../../.env' });

const { Pool } = pg;

const pool = new Pool({
  host: process.env.PGHOST,
  port: process.env.PGPORT,
  database: process.env.PGDATABASE,
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

pool.on('error', (err) => {
  console.error('[DATABASE ERROR]', {
    message: err.message,
    timestamp: new Date().toISOString(),
  });
});

pool.on('connect', () => {
  console.log('[DATABASE] Connection pool initialized');
});

const query = async (text, params) => {
  const start = Date.now();
  try {
    const result = await pool.query(text, params);
    const duration = Date.now() - start;
    console.log('[DATABASE] Query executed', { duration: `${duration}ms` });
    return result;
  } catch (error) {
    console.error('[DATABASE ERROR]', {
      message: error.message,
      query: text,
      timestamp: new Date().toISOString(),
    });
    throw error;
  }
};

const getClient = async () => {
  return await pool.connect();
};

export { pool, query, getClient };

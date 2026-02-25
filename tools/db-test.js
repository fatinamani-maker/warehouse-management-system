const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

// Load frontend .env if present
const envPath = path.resolve(__dirname, '..', 'frontend', '.env');
if (fs.existsSync(envPath)) {
  const env = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  env.forEach(line => {
    const m = line.match(/^([^=#]+)=(.*)$/);
    if (m) {
      const key = m[1].trim();
      let val = m[2].trim();
      if (val.startsWith('"') && val.endsWith('"')) val = val.slice(1,-1);
      if (!process.env[key]) process.env[key] = val;
    }
  });
}

const pool = new Pool({
  host: process.env.PGHOST || process.env.DB_HOST || 'localhost',
  port: process.env.PGPORT ? parseInt(process.env.PGPORT, 10) : (process.env.DB_PORT ? parseInt(process.env.DB_PORT,10): 5432),
  database: process.env.PGDATABASE || process.env.DB_NAME,
  user: process.env.PGUSER || process.env.DB_USER,
  password: process.env.PGPASSWORD || process.env.DB_PASS,
  connectionTimeoutMillis: 5000,
});

(async () => {
  try {
    const client = await pool.connect();
    const res = await client.query('SELECT NOW() as now');
    console.log('Connected — server time:', res.rows[0].now);
    client.release();
    await pool.end();
    process.exit(0);
  } catch (err) {
    console.error('Connection failed:', err.message || err);
    process.exit(2);
  }
})();

import { Pool } from 'pg';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from frontend directory
const envPath = path.join(__dirname, 'frontend', '.env');
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
}

const pool = new Pool({
  host: process.env.PGHOST || 'localhost',
  port: process.env.PGPORT ? parseInt(process.env.PGPORT, 10) : 5432,
  database: process.env.PGDATABASE || 'wms',
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || 'qwe123',
});

const migrationFile = path.join(__dirname, 'backend', 'migrations', '20260212_001_add_password_to_users.sql');
const sql = fs.readFileSync(migrationFile, 'utf8');

console.log('Running migration: 20260212_001_add_password_to_users.sql');

pool.query(sql)
  .then(() => {
    console.log('✓ Migration completed successfully');
    process.exit(0);
  })
  .catch((err) => {
    console.error('✗ Migration failed:', err.message);
    process.exit(1);
  })
  .finally(() => {
    pool.end();
  });

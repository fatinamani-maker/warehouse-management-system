import { pool } from './backend/src/db/connection.js';
import { hashPassword } from './backend/src/services/loginService.js';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env
const envPath = path.join(__dirname, 'frontend', '.env');
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
}

(async () => {
  const client = await pool.connect();
  try {
    console.log('🔍 Checking for existing test tenant...');
    
    // Create tenant if not exists
    const tenantResult = await client.query(
      `INSERT INTO public.tenants (tenant_id, tenant_name, status) 
       VALUES ('TN000001', 'Default Tenant', 'active')
       ON CONFLICT (tenant_id) DO NOTHING
       RETURNING tenant_id`
    );
    
    if (tenantResult.rows.length > 0) {
      console.log('✓ Tenant created: TN000001');
    } else {
      console.log('✓ Tenant already exists: TN000001');
    }

    // Create admin role if not exists (roles are global, not tenant-specific)
    const roleResult = await client.query(
      `INSERT INTO public.roles (role_id, role_name, is_system) 
       VALUES ('admin', 'Administrator', true)
       ON CONFLICT (role_id) DO NOTHING
       RETURNING role_id`
    );
    
    if (roleResult.rows.length > 0) {
      console.log('✓ Role created: admin');
    } else {
      console.log('✓ Role already exists: admin');
    }

    // Hash password for test user
    let hashedPassword;
    try {
      hashedPassword = await hashPassword('TestPassword123!');
    } catch (err) {
      console.log('ℹ Using test password hashing...');
      // Generate a simple hash for testing if bcrypt isn't available
      const bcrypt = await import('bcryptjs');
      hashedPassword = await bcrypt.default.hash('TestPassword123!', 10);
    }

    // Create test user
    const userResult = await client.query(
      `INSERT INTO public.users (tenant_id, user_name, email, is_active, password_hash) 
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO NOTHING
       RETURNING user_id, email`,
      ['TN000001', 'Test Admin', 'admin@example.com', true, hashedPassword]
    );
    
    if (userResult.rows.length > 0) {
      const user = userResult.rows[0];
      console.log(`✓ Test user created: ${user.email} (${user.user_id})`);

      // Assign admin role to user
      await client.query(
        `INSERT INTO public.user_roles (user_id, role_id)
         VALUES ($1, 'admin')
         ON CONFLICT (user_id, role_id) DO NOTHING`,
        [user.user_id]
      );
      
      console.log('✓ Admin role assigned');
    } else {
      console.log('✓ Test user already exists: admin@example.com');
    }

    console.log('\n✅ Database seeding completed successfully!');
    console.log('\n📝 Test Credentials:');
    console.log('   Email: admin@example.com');
    console.log('   Password: TestPassword123!');

  } catch (err) {
    console.error('❌ Seeding failed:', err.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
})();

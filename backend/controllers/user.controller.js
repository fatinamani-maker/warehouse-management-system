import { query } from '../config/database.js';
import { validatePasswordComplexity, hashPassword, maskSensitive } from '../utils/auth.utils.js';

const createUser = async (req, res, next) => {
  try {
    console.log('[CREATE USER] Route hit', {
      timestamp: new Date().toISOString(),
    });

    const { email, password, first_name, last_name, role_id } = req.body;
    const tenantId = req.context.tenant_id;

    console.log('[CREATE USER] Request body received', {
      email,
      first_name,
      last_name,
      role_id,
      tenant_id: tenantId,
      password: maskSensitive(password),
    });

    // Validate required fields
    if (!email || !password || !first_name || !last_name) {
      console.log('[CREATE USER] Validation failed - missing fields', {
        email: !!email,
        password: !!password,
        first_name: !!first_name,
        last_name: !!last_name,
      });
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_FIELDS',
          message: 'Email, password, first_name, and last_name are required',
        },
      });
    }

    // Validate password complexity
    const passwordValidation = validatePasswordComplexity(password);
    if (!passwordValidation.valid) {
      console.log('[CREATE USER] Password validation failed', {
        email,
        reason: passwordValidation.message,
      });
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_PASSWORD',
          message: passwordValidation.message,
        },
      });
    }

    // Check if user already exists
    console.log('[CREATE USER] Checking if user exists', { email, tenant_id: tenantId });
    const existingUserResult = await query(
      'SELECT user_id FROM users WHERE email = $1 AND tenant_id = $2',
      [email, tenantId]
    );

    if (existingUserResult.rows.length > 0) {
      console.log('[CREATE USER] User already exists', { email, tenant_id: tenantId });
      return res.status(400).json({
        success: false,
        error: {
          code: 'USER_EXISTS',
          message: 'User with this email already exists',
        },
      });
    }

    // Hash password
    console.log('[CREATE USER] Hashing password', { email });
    const hashedPassword = await hashPassword(password);
    console.log('[CREATE USER] Password hashed successfully', { email });

    // Insert user into database
    console.log('[CREATE USER] Inserting user into database', {
      email,
      first_name,
      last_name,
      role_id,
      tenant_id: tenantId,
    });

    const insertResult = await query(
  `INSERT INTO users (
      email,
      password_hash,
      first_name,
      last_name,
      tenant_id,
      is_active,
      created_at,
      updated_at
   )
   VALUES ($1, $2, $3, $4, $5, true, NOW(), NOW())
   RETURNING user_id, email, first_name, last_name, tenant_id, created_at`,
  [email, hashedPassword, first_name, last_name, tenantId]
);


    const newUser = insertResult.rows[0];
    console.log('[CREATE USER] User successfully saved to database', {
      user_id: newUser.user_id,
      email: newUser.email,
      tenant_id: newUser.tenant_id,
      created_at: newUser.created_at,
    });

    return res.status(201).json({
      success: true,
      data: {
        message: 'User created successfully',
        user: {
          user_id: newUser.user_id,
          email: newUser.email,
          first_name: newUser.first_name,
          last_name: newUser.last_name,
          role_id: newUser.role_id,
          tenant_id: newUser.tenant_id,
          created_at: newUser.created_at,
        },
      },
    });
  } catch (error) {
    console.error('[CREATE USER] Error occurred', {
      message: error.message,
      code: error.code,
      detail: error.detail,
      timestamp: new Date().toISOString(),
    });

    // Handle specific database errors
    if (error.code === '23505') {
      // Unique constraint violation
      return res.status(400).json({
        success: false,
        error: {
          code: 'USER_EXISTS',
          message: 'User with this email already exists',
        },
      });
    }

    if (error.code === '23502') {
      // Not null constraint violation
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_FIELDS',
          message: 'Required fields are missing',
        },
      });
    }

    // Pass to error handler
    return res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        message: 'Internal server error',
      },
    });
  }
};

const listUsers = async (req, res, next) => {
  try {
    const { page = 1, pageSize = 20 } = req.query;
    const tenantId = req.context.tenant_id;

    console.log('[LIST USERS] Route hit', {
      page,
      pageSize,
      tenant_id: tenantId,
      timestamp: new Date().toISOString(),
    });

    const offset = (Number(page) - 1) * Number(pageSize);

    const usersResult = await query(
      `SELECT user_id, email, first_name, last_name, role_id, created_at, updated_at 
       FROM users 
       WHERE tenant_id = $1
       ORDER BY created_at DESC
       LIMIT $2 OFFSET $3`,
      [tenantId, Number(pageSize), offset]
    );

    const countResult = await query(
      'SELECT COUNT(*) as total FROM users WHERE tenant_id = $1',
      [tenantId]
    );

    const total = Number(countResult.rows[0].total);

    console.log('[LIST USERS] Retrieved users', {
      count: usersResult.rows.length,
      total,
      page,
      pageSize,
      tenant_id: tenantId,
    });

    return res.status(200).json({
      success: true,
      data: usersResult.rows,
      pagination: {
        page: Number(page),
        pageSize: Number(pageSize),
        total,
        totalPages: Math.ceil(total / Number(pageSize)),
      },
    });
  } catch (error) {
    console.error('[LIST USERS] Error occurred', {
      message: error.message,
      tenant_id: req.context.tenant_id,
      timestamp: new Date().toISOString(),
    });

    return res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        message: 'Internal server error',
      },
    });
  }
};

const getUserById = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const tenantId = req.context.tenant_id;

    console.log('[GET USER] Route hit', {
      user_id: userId,
      tenant_id: tenantId,
      timestamp: new Date().toISOString(),
    });

    const result = await query(
      `SELECT user_id, email, first_name, last_name, role_id, created_at, updated_at 
       FROM users 
       WHERE user_id = $1 AND tenant_id = $2`,
      [userId, tenantId]
    );

    if (result.rows.length === 0) {
      console.log('[GET USER] User not found', { user_id: userId, tenant_id: tenantId });
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'User not found',
        },
      });
    }

    const user = result.rows[0];
    console.log('[GET USER] User retrieved', { user_id: user.user_id, tenant_id: tenantId });

    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error('[GET USER] Error occurred', {
      message: error.message,
      user_id: req.params.userId,
      tenant_id: req.context.tenant_id,
      timestamp: new Date().toISOString(),
    });

    return res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        message: 'Internal server error',
      },
    });
  }
};

const updateUser = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { first_name, last_name, role_id } = req.body;
    const tenantId = req.context.tenant_id;

    console.log('[UPDATE USER] Route hit', {
      user_id: userId,
      updates: { first_name, last_name, role_id },
      tenant_id: tenantId,
      timestamp: new Date().toISOString(),
    });

    // Verify user exists
    const userExists = await query(
      'SELECT user_id FROM users WHERE user_id = $1 AND tenant_id = $2',
      [userId, tenantId]
    );

    if (userExists.rows.length === 0) {
      console.log('[UPDATE USER] User not found', { user_id: userId, tenant_id: tenantId });
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'User not found',
        },
      });
    }

    // Build update query dynamically
    const updates = [];
    const values = [userId, tenantId];
    let paramCount = 3;

    if (first_name !== undefined) {
      updates.push(`first_name = $${paramCount}`);
      values.splice(-1, 0, first_name);
      paramCount++;
    }

    if (last_name !== undefined) {
      updates.push(`last_name = $${paramCount}`);
      values.splice(-1, 0, last_name);
      paramCount++;
    }

    if (role_id !== undefined) {
      updates.push(`role_id = $${paramCount}`);
      values.splice(-1, 0, role_id);
      paramCount++;
    }

    if (updates.length === 0) {
      console.log('[UPDATE USER] No updates provided');
      return res.status(400).json({
        success: false,
        error: {
          code: 'NO_UPDATES',
          message: 'No fields to update',
        },
      });
    }

    updates.push('updated_at = NOW()');

    const updateQuery = `
      UPDATE users 
      SET ${updates.join(', ')}
      WHERE user_id = $1 AND tenant_id = $2
      RETURNING user_id, email, first_name, last_name, role_id, created_at, updated_at
    `;

    const result = await query(updateQuery, values);
    const updatedUser = result.rows[0];

    console.log('[UPDATE USER] User successfully updated', {
      user_id: updatedUser.user_id,
      tenant_id: tenantId,
      updated_at: updatedUser.updated_at,
    });

    return res.status(200).json({
      success: true,
      data: {
        message: 'User updated successfully',
        user: updatedUser,
      },
    });
  } catch (error) {
    console.error('[UPDATE USER] Error occurred', {
      message: error.message,
      user_id: req.params.userId,
      tenant_id: req.context.tenant_id,
      timestamp: new Date().toISOString(),
    });

    return res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        message: 'Internal server error',
      },
    });
  }
};

export {
  createUser,
  listUsers,
  getUserById,
  updateUser,
};

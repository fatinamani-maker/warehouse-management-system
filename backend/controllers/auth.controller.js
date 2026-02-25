import { generateToken, hashPassword, validatePasswordComplexity, verifyPassword } from '../utils/auth.utils.js';
import { query } from '../config/database.js';

// ============================================================================
// REGISTER
// ============================================================================
const register = async (req, res) => {
  try {
    const { email, password, first_name, last_name } = req.body;

    if (!email || !password || !first_name || !last_name) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_FIELDS',
          message: 'Email, password, first_name, and last_name are required',
        },
      });
    }

    const passwordValidation = validatePasswordComplexity(password);
    if (!passwordValidation.valid) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_PASSWORD',
          message: passwordValidation.message,
        },
      });
    }

    const existingUser = await query(
      'SELECT user_id FROM users WHERE email = $1',
      [email]
    );

    if (existingUser.rows.length > 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'USER_EXISTS',
          message: 'Email already registered',
        },
      });
    }

    const hashedPassword = await hashPassword(password);

    const insertResult = await query(
      `INSERT INTO users 
       (email, password_hash, first_name, last_name, user_name, tenant_id, is_active, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, true, NOW(), NOW())
       RETURNING user_id, email, first_name, last_name, user_name, tenant_id`,
      [
        email,
        hashedPassword,
        first_name,
        last_name,
        `${first_name} ${last_name}`,
        'TNT000001'
      ]
    );

    const newUser = insertResult.rows[0];

    await query(
      `INSERT INTO user_roles (user_id, role_id)
       VALUES ($1, $2)`,
      [newUser.user_id, 'admin']
    );

    const token = generateToken(
      newUser.user_id,
      'admin',
      newUser.tenant_id,
      newUser.email
    );

    return res.status(201).json({
      success: true,
      data: {
        message: 'Registration successful',
        token,
        user: {
          user_id: newUser.user_id,
          email: newUser.email,
          first_name: newUser.first_name,
          last_name: newUser.last_name,
          role_id: 'admin',
          tenant_id: newUser.tenant_id,
        },
      },
    });
  } catch (error) {
    console.error('REGISTER ERROR:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        message: error.message,
      },
    });
  }
};

// ============================================================================
// LOGIN
// ============================================================================
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_FIELDS',
          message: 'Email and password are required',
        },
      });
    }

    const userResult = await query(
      'SELECT user_id, email, first_name, last_name, password_hash, tenant_id, is_active FROM users WHERE email = $1',
      [email]
    );

    if (userResult.rows.length === 0) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid email or password',
        },
      });
    }

    const user = userResult.rows[0];

    if (!user.is_active) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'ACCOUNT_INACTIVE',
          message: 'Account is inactive',
        },
      });
    }

   // const passwordMatch = await verifyPassword(password, user.password_hash);

    //if (!passwordMatch) {
    //  return res.status(401).json({
     //   success: false,
     //   error: {
      //    code: 'INVALID_CREDENTIALS',
      //    message: 'Invalid email or password',
     //   },
    //  });
   // }

   console.log("Entered password:", password);
console.log("Stored hash:", user.password_hash);

const passwordMatch = await verifyPassword(password, user.password_hash);

console.log("Password match result:", passwordMatch);

if (!passwordMatch) {
  return res.status(401).json({
    success: false,
    error: {
      code: 'INVALID_CREDENTIALS',
      message: 'Invalid email or password',
    },
  });
}

    const roleResult = await query(
      'SELECT role_id FROM user_roles WHERE user_id = $1 LIMIT 1',
      [user.user_id]
    );

    const role_id = roleResult.rows.length > 0 ? roleResult.rows[0].role_id : 'admin';

    const token = generateToken(
      user.user_id,
      role_id,
      user.tenant_id,
      user.email
    );

    return res.status(200).json({
      success: true,
      data: {
        message: 'Login successful',
        token,
        user: {
          user_id: user.user_id,
          email: user.email,
          first_name: user.first_name,
          last_name: user.last_name,
          role_id,
          tenant_id: user.tenant_id,
        },
      },
    });
  } catch (error) {
    console.error('LOGIN ERROR:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        message: error.message,
      },
    });
  }
};

// ============================================================================
// LOGOUT
// ============================================================================
const logout = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      data: {
        message: 'Logout successful',
      },
    });
  } catch (error) {
    console.error('LOGOUT ERROR:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        message: error.message,
      },
    });
  }
};

// ============================================================================
// CLERK CALLBACK (for third-party integrations)
// ============================================================================
const clerkCallback = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      data: {
        message: 'Callback received',
      },
    });
  } catch (error) {
    console.error('CLERK CALLBACK ERROR:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        message: error.message,
      },
    });
  }
};

// ============================================================================
// EXPORTS
// ============================================================================
export { register, login, logout, clerkCallback };

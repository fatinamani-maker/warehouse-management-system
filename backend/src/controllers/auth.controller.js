import { query } from "../db/connection.js";
import {
  validatePasswordComplexity,
  hashPassword,
  verifyPassword,
  generateToken,
  maskSensitive,
} from "../../utils/auth.utils.js";

/**
 * Register a new user
 * POST /api/auth/register
 * Body: { email, password, first_name, last_name }
 * tenant_id defaults to "TNT000001" (single-tenant)
 * 
 * User is inserted into users table without role_id
 * User role is inserted separately into user_roles junction table
 */
async function register(req, res, next) {
  const requestId = Math.random().toString(36).substring(7);
  try {
    console.log(`[REGISTER:${requestId}] Route hit`);

    const { email, password, first_name, last_name, tenant_id: requestTenantId } = req.body;

    // ============================================
    // 1. VALIDATE REQUIRED FIELDS
    // ============================================
    console.log(`[REGISTER:${requestId}] Step 1: Validating required fields`);
    
    if (!email || !password || !first_name || !last_name) {
      console.warn(`[REGISTER:${requestId}] Missing required fields`, {
        email: !!email,
        password: !!password,
        first_name: !!first_name,
        last_name: !!last_name,
      });
      
      return res.status(400).json({
        success: false,
        error: {
          code: "MISSING_FIELDS",
          message: "Email, password, first_name, and last_name are required",
        },
      });
    }

    // ============================================
    // 2. ASSIGN DEFAULT TENANT_ID IF NOT PROVIDED
    // ============================================
    const tenant_id = requestTenantId || "TNT000001";
    console.log(`[REGISTER:${requestId}] Step 2: Using tenant_id: ${tenant_id}`);

    // ============================================
    // 3. VALIDATE EMAIL FORMAT
    // ============================================
    console.log(`[REGISTER:${requestId}] Step 3: Validating email format`);
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      console.warn(`[REGISTER:${requestId}] Invalid email format: ${email}`);
      
      return res.status(400).json({
        success: false,
        error: {
          code: "INVALID_EMAIL",
          message: "Invalid email address format",
        },
      });
    }

    // ============================================
    // 4. VALIDATE PASSWORD COMPLEXITY
    // ============================================
    console.log(`[REGISTER:${requestId}] Step 4: Validating password complexity`);
    const passwordValidation = validatePasswordComplexity(password);
    if (!passwordValidation.valid) {
      console.warn(`[REGISTER:${requestId}] Password validation failed:`, passwordValidation.message);
      
      return res.status(400).json({
        success: false,
        error: {
          code: "INVALID_PASSWORD",
          message: passwordValidation.message,
        },
      });
    }

    // ============================================
    // 5. FETCH TENANT AND ITS DEFAULT ROLE
    // ============================================
    console.log(`[REGISTER:${requestId}] Step 5: Fetching tenant and default role`);
    
    let tenantResult;
    try {
      tenantResult = await query(
        "SELECT tenant_id, default_role_id FROM public.tenants WHERE tenant_id = $1 LIMIT 1",
        [tenant_id]
      );
    } catch (dbError) {
      console.error(`[REGISTER:${requestId}] Database error fetching tenant:`, {
        message: dbError.message,
        code: dbError.code,
      });
      throw dbError;
    }

    if (!tenantResult.rows || tenantResult.rows.length === 0) {
      console.warn(`[REGISTER:${requestId}] Tenant not found: ${tenant_id}`);
      
      return res.status(400).json({
        success: false,
        error: {
          code: "INVALID_TENANT",
          message: "Invalid tenant_id provided",
        },
      });
    }

    const tenant = tenantResult.rows[0];
    console.log(`[REGISTER:${requestId}] Tenant found:`, {
      tenant_id: tenant.tenant_id,
      default_role_id: tenant.default_role_id,
    });

    // Validate that tenant has a default role configured
    if (!tenant.default_role_id) {
      console.error(`[REGISTER:${requestId}] Tenant has no default role configured: ${tenant_id}`);
      
      return res.status(500).json({
        success: false,
        error: {
          code: "TENANT_CONFIG_ERROR",
          message: "Tenant is not properly configured with a default role",
        },
      });
    }

    const defaultRoleId = tenant.default_role_id;
    console.log(`[REGISTER:${requestId}] Using default role_id from tenant: ${defaultRoleId}`);


    // ============================================
    // 6. CHECK IF USER ALREADY EXISTS
    // ============================================
    console.log(`[REGISTER:${requestId}] Step 6: Checking for duplicate email: ${email}`);
    
    let existingUser;
    try {
      existingUser = await query(
        "SELECT user_id, email FROM public.users WHERE LOWER(email) = LOWER($1) AND tenant_id = $2",
        [email, tenant_id]
      );
    } catch (dbError) {
      console.error(`[REGISTER:${requestId}] Database error checking user existence:`, {
        message: dbError.message,
        code: dbError.code,
      });
      throw dbError;
    }

    if (existingUser.rows && existingUser.rows.length > 0) {
      console.warn(`[REGISTER:${requestId}] User already exists: ${email}`);
      
      return res.status(409).json({
        success: false,
        error: {
          code: "USER_EXISTS",
          message: "Email already registered",
        },
      });
    }

    // ============================================
    // 7. HASH PASSWORD
    // ============================================
    console.log(`[REGISTER:${requestId}] Step 7: Hashing password`);
    
    let hashedPassword;
    try {
      hashedPassword = await hashPassword(password);
      console.log(`[REGISTER:${requestId}] Password hashed successfully`);
    } catch (hashError) {
      console.error(`[REGISTER:${requestId}] Password hashing failed:`, {
        message: hashError.message,
      });
      throw new Error("Failed to hash password");
    }

    // ============================================
    // 8. CREATE USER_NAME
    // ============================================
    const user_name = `${first_name} ${last_name}`.trim();
    console.log(`[REGISTER:${requestId}] Step 8: User name: ${user_name}`);

    // ============================================
    // 9. INSERT USER INTO DATABASE
    // ============================================
    console.log(`[REGISTER:${requestId}] Step 9: Inserting user into database`);
    
    let insertResult;
    try {
      insertResult = await query(
        `INSERT INTO public.users 
         (tenant_id, email, password_hash, user_name, first_name, last_name, is_active, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, true, NOW(), NOW())
         RETURNING user_id, email, user_name, first_name, last_name, created_at, tenant_id`,
        [tenant_id, email, hashedPassword, user_name, first_name, last_name]
      );
    } catch (insertError) {
      console.error(`[REGISTER:${requestId}] Database insert error:`, {
        message: insertError.message,
        code: insertError.code,
        detail: insertError.detail,
      });
      throw insertError;
    }

    if (!insertResult.rows || insertResult.rows.length === 0) {
      console.error(`[REGISTER:${requestId}] Insert succeeded but returned no rows`);
      
      return res.status(500).json({
        success: false,
        error: {
          code: "SERVER_ERROR",
          message: "Failed to create user - no data returned",
        },
      });
    }

    const newUser = insertResult.rows[0];
    console.log(`[REGISTER:${requestId}] User created successfully:`, {
      user_id: newUser.user_id,
      email: newUser.email,
      tenant_id: newUser.tenant_id,
    });

    // ============================================
    // 10. INSERT USER ROLE INTO user_roles JUNCTION TABLE
    // ============================================
    console.log(`[REGISTER:${requestId}] Step 10: Inserting user role into user_roles table with role_id: ${defaultRoleId}`);
    
    try {
      await query(
        `INSERT INTO public.user_roles (user_id, role_id)
         VALUES ($1, $2)`,
        [newUser.user_id, defaultRoleId]
      );
      console.log(`[REGISTER:${requestId}] User role inserted successfully`);
    } catch (roleInsertError) {
      console.error(`[REGISTER:${requestId}] Failed to insert user role:`, {
        message: roleInsertError.message,
        code: roleInsertError.code,
        detail: roleInsertError.detail,
      });
      throw roleInsertError;
    }

    // ============================================
    // 11. GENERATE JWT TOKEN
    // ============================================
    console.log(`[REGISTER:${requestId}] Step 11: Generating JWT token`);
    const token = generateToken(newUser.user_id, defaultRoleId, tenant_id, email);

    // ============================================
    // 12. RETURN SUCCESS RESPONSE
    // ============================================
    console.log(`[REGISTER:${requestId}] Step 12: Registration complete - sending 201 response`);
    
    return res.status(201).json({
      success: true,
      data: {
        message: "Registration successful",
        token,
        user: {
          user_id: newUser.user_id,
          email: newUser.email,
          first_name: newUser.first_name,
          last_name: newUser.last_name,
          user_name: newUser.user_name,
          role_id: defaultRoleId,
          tenant_id: newUser.tenant_id,
        },
      },
    });

  } catch (error) {
    // ============================================
    // ERROR HANDLING
    // ============================================
    const errorContext = {
      timestamp: new Date().toISOString(),
      message: error.message,
      code: error.code,
      detail: error.detail,
      stack: error.stack,
    };

    console.error(`[REGISTER:${requestId}] Fatal error:`, errorContext);

    // PostgreSQL: Unique constraint violation (email already exists)
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        error: {
          code: "USER_EXISTS",
          message: "Email already registered",
        },
      });
    }

    // PostgreSQL: Foreign key violation (invalid tenant_id)
    if (error.code === "23503") {
      return res.status(400).json({
        success: false,
        error: {
          code: "INVALID_TENANT",
          message: "Invalid tenant_id provided",
        },
      });
    }

    // PostgreSQL: Not null violation (missing required column)
    if (error.code === "23502") {
      return res.status(400).json({
        success: false,
        error: {
          code: "INVALID_DATA",
          message: "Missing required data for registration",
        },
      });
    }

    // Default 500 error
    return res.status(500).json({
      success: false,
      error: {
        code: "SERVER_ERROR",
        message: "Registration failed. Please try again later.",
        // Only include details in development
        ...(process.env.NODE_ENV === "development" && { detail: error.message }),
      },
    });
  }
}

/**
 * Login user
 * Legacy password login route removed (Clerk-only authentication)
 * Body: { email, password }
 * tenant_id is fetched from user record (not required in request)
 */
async function login(req, res, next) {
  const requestId = Math.random().toString(36).substring(7);
  try {
    console.log(`[LOGIN:${requestId}] Route hit`);

    const { email, password } = req.body;

    // ============================================
    // 1. VALIDATE REQUIRED FIELDS
    // ============================================
    console.log(`[LOGIN:${requestId}] Step 1: Validating required fields`);
    
    if (!email || !password) {
      console.warn(`[LOGIN:${requestId}] Missing required fields`, {
        email: !!email,
        password: !!password,
      });

      return res.status(400).json({
        success: false,
        error: {
          code: "MISSING_FIELDS",
          message: "Email and password are required",
        },
      });
    }

    // ============================================
    // 2. QUERY USER BY EMAIL (WITHOUT tenant_id)
    // ============================================
    console.log(`[LOGIN:${requestId}] Step 2: Looking up user by email: ${email}`);
    
    let userQuery;
    try {
      userQuery = await query(
        `SELECT user_id, email, password_hash, first_name, last_name, user_name, tenant_id, is_active 
         FROM public.users
         WHERE LOWER(email) = LOWER($1)
         LIMIT 1`,
        [email]
      );
    } catch (dbError) {
      console.error(`[LOGIN:${requestId}] Database query error:`, {
        message: dbError?.message || 'Unknown error',
        code: dbError?.code,
        stack: dbError?.stack,
      });
      throw dbError;
    }

    if (!userQuery.rows || userQuery.rows.length === 0) {
      console.warn(`[LOGIN:${requestId}] User not found: ${email}`);

      return res.status(401).json({
        success: false,
        error: {
          code: "INVALID_CREDENTIALS",
          message: "Invalid email or password",
        },
      });
    }

    const user = userQuery.rows[0];
    console.log(`[LOGIN:${requestId}] User found: ${user.user_id}, tenant_id: ${user.tenant_id}`);

    // ============================================
    // 3. CHECK IF USER IS ACTIVE
    // ============================================
    console.log(`[LOGIN:${requestId}] Step 3: Checking if user is active`);
    
    if (!user.is_active) {
      console.warn(`[LOGIN:${requestId}] User account is inactive: ${user.user_id}`);

      return res.status(401).json({
        success: false,
        error: {
          code: "ACCOUNT_INACTIVE",
          message: "User account is inactive",
        },
      });
    }

    // ============================================
    // 4. CHECK IF USER HAS PASSWORD (defensive null check)
    // ============================================
    console.log(`[LOGIN:${requestId}] Step 4: Checking if user has password set`);
    
    if (!user.password_hash || typeof user.password_hash !== 'string') {
      console.warn(`[LOGIN:${requestId}] User has no password set or invalid format: ${user.user_id}`);

      return res.status(401).json({
        success: false,
        error: {
          code: "NO_PASSWORD_SET",
          message: "User account does not have password-based authentication",
        },
      });
    }

    // ============================================
    // 5. VERIFY PASSWORD (with defensive error handling)
    // ============================================
    console.log(`[LOGIN:${requestId}] Step 5: Verifying password`);

    let isPasswordValid = false;
    try {
      isPasswordValid = await verifyPassword(password, user.password_hash);
    } catch (verifyError) {
      console.error(`[LOGIN:${requestId}] Password verification error:`, {
        message: verifyError?.message || 'Unknown error',
        name: verifyError?.name,
        stack: verifyError?.stack,
      });
      // Treat crypto errors as invalid password (security best practice)
      isPasswordValid = false;
    }

    if (!isPasswordValid) {
      console.warn(`[LOGIN:${requestId}] Password verification failed for user: ${user.user_id}`);

      return res.status(401).json({
        success: false,
        error: {
          code: "INVALID_CREDENTIALS",
          message: "Invalid email or password",
        },
      });
    }

    console.log(`[LOGIN:${requestId}] Password verified successfully`);

    // ============================================
    // 6. FETCH USER ROLE FROM user_roles JUNCTION TABLE
    // ============================================
    console.log(`[LOGIN:${requestId}] Step 6: Fetching user role from user_roles table`);
    
    let roleQuery;
    try {
      roleQuery = await query(
        `SELECT role_id FROM public.user_roles
         WHERE user_id = $1
         LIMIT 1`,
        [user.user_id]
      );
    } catch (roleError) {
      console.error(`[LOGIN:${requestId}] Failed to fetch user role:`, {
        message: roleError?.message || 'Unknown error',
        code: roleError?.code,
        stack: roleError?.stack,
      });
      throw roleError;
    }

    // Defensive check: ensure roleQuery.rows exists and has data
    if (!roleQuery || !roleQuery.rows || !Array.isArray(roleQuery.rows) || roleQuery.rows.length === 0) {
      console.warn(`[LOGIN:${requestId}] User has no role assigned: ${user.user_id}`);
      
      return res.status(500).json({
        success: false,
        error: {
          code: "USER_ROLE_NOT_FOUND",
          message: "User role not properly configured",
        },
      });
    }

    const role_id = roleQuery.rows[0].role_id;
    
    // Defensive check: role_id should exist
    if (!role_id) {
      console.error(`[LOGIN:${requestId}] Role ID is null or undefined for user: ${user.user_id}`);
      
      return res.status(500).json({
        success: false,
        error: {
          code: "USER_ROLE_NOT_FOUND",
          message: "User role not properly configured",
        },
      });
    }

    console.log(`[LOGIN:${requestId}] User role fetched: ${role_id}`);

    // ============================================
    // 7. GENERATE JWT TOKEN (with defensive error handling)
    // ============================================
    console.log(`[LOGIN:${requestId}] Step 7: Generating JWT token with user_id=${user.user_id}, role_id=${role_id}, tenant_id=${user.tenant_id}`);
    
    let token;
    try {
      token = generateToken(user.user_id, role_id, user.tenant_id, user.email);
      
      // Defensive check: token should be a non-empty string
      if (!token || typeof token !== 'string') {
        console.error(`[LOGIN:${requestId}] Token generation returned invalid value:`, {
          tokenType: typeof token,
          tokenValue: token,
        });
        throw new Error(`Token generation failed: invalid return value`);
      }
    } catch (tokenError) {
      console.error(`[LOGIN:${requestId}] Token generation error:`, {
        message: tokenError?.message || 'Unknown error',
        name: tokenError?.name,
        stack: tokenError?.stack,
      });
      throw tokenError;
    }

    console.log(`[LOGIN:${requestId}] Token generated successfully`);

    // ============================================
    // 8. RETURN SUCCESS RESPONSE
    // ============================================
    console.log(`[LOGIN:${requestId}] Step 8: Login successful for user: ${user.user_id}`);

    return res.status(200).json({
      success: true,
      data: {
        message: "Login successful",
        token,
        user: {
          user_id: user.user_id,
          email: user.email,
          first_name: user.first_name,
          last_name: user.last_name,
          user_name: user.user_name,
          role_id,
          tenant_id: user.tenant_id,
        },
      },
    });

  } catch (error) {
    // ============================================
    // ERROR HANDLING - Production safe with full logs
    // ============================================
    const errorContext = {
      timestamp: new Date().toISOString(),
      message: error?.message || 'Unknown error occurred',
      code: error?.code,
      name: error?.name,
      stack: error?.stack,
    };

    console.error(`[LOGIN:${requestId}] Fatal error:`, errorContext);

    return res.status(500).json({
      success: false,
      error: {
        code: "SERVER_ERROR",
        message: "Login failed. Please try again later.",
        // Only include details in development
        ...(process.env.NODE_ENV === "development" && { detail: error?.message }),
      },
    });
  }
}

/**
 * Refresh access token
 * POST /api/auth/refresh
 */
async function refreshToken(req, res, next) {
  try {
    console.log("[REFRESH] Route hit");

    const { refreshToken: token } = req.body;

    if (!token) {
      return res.status(400).json({
        success: false,
        error: {
          code: "MISSING_TOKEN",
          message: "Refresh token is required",
        },
      });
    }

    // TODO: Implement refresh token logic
    // For now, return placeholder

    return res.status(200).json({
      success: true,
      message: "Token refreshed (placeholder)",
      data: { token },
    });
  } catch (error) {
    console.error("[REFRESH] Error:", error.message);

    return res.status(500).json({
      success: false,
      error: {
        code: "SERVER_ERROR",
        message: "Token refresh failed",
      },
    });
  }
}


/**
 * Logout user
 * POST /api/auth/logout
 */
async function logout(_req, res) {
  return res.status(200).json({
    success: true,
    data: {
      message: "Logout successful",
    },
  });
}

/**
 * Clerk callback endpoint
 * POST /api/auth/clerk-callback
 */
async function clerkCallback(_req, res) {
  return res.status(200).json({
    success: true,
    data: {
      message: "Callback received",
    },
  });
}
export { register, login, refreshToken, logout, clerkCallback };




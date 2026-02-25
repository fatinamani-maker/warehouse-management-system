import { query } from "../../db/connection.js";
import { hashPassword, validatePasswordComplexity } from "../../../utils/auth.utils.js";

function parsePositiveInt(value, fallback, max = 200) {
  const parsed = Number.parseInt(String(value ?? ""), 10);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return fallback;
  }
  return Math.min(parsed, max);
}

async function listUsers(req, res) {
  try {
    const tenantId = req.user?.tenant_id;
    const page = parsePositiveInt(req.query.page, 1);
    const pageSize = parsePositiveInt(req.query.pageSize, 20);
    const offset = (page - 1) * pageSize;

    const countResult = await query(
      "SELECT COUNT(*)::int AS total FROM public.users WHERE tenant_id = $1 AND is_active = true",
      [tenantId]
    );

    const rows = await query(
      `SELECT u.user_id, u.email, u.first_name, u.last_name, u.is_active, u.created_at,
              COALESCE(ur.role_id, 'readonly') AS role
       FROM public.users u
       LEFT JOIN public.user_roles ur ON ur.user_id = u.user_id
       WHERE u.tenant_id = $1 AND u.is_active = true
       ORDER BY u.created_at DESC
       LIMIT $2 OFFSET $3`,
      [tenantId, pageSize, offset]
    );

    return res.json({
      success: true,
      items: rows.rows,
      pagination: {
        page,
        pageSize,
        total: countResult.rows[0]?.total || 0,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: { code: "INTERNAL_SERVER_ERROR", message: "Failed to list users" },
    });
  }
}

async function createUser(req, res) {
  try {
    const tenantId = req.user?.tenant_id;
    const { email, first_name, last_name, role = "admin", password } = req.body || {};

    if (!email || !first_name || !last_name || !password) {
      return res.status(400).json({
        success: false,
        error: { code: "BAD_REQUEST", message: "email, first_name, last_name, password are required" },
      });
    }

    const roleId = String(role).toLowerCase();
    const allowedRoles = new Set(["superadmin", "hqadmin", "storemanager", "admin"]);
    if (!allowedRoles.has(roleId)) {
      return res.status(400).json({
        success: false,
        error: { code: "BAD_REQUEST", message: "Invalid role" },
      });
    }

    const validation = validatePasswordComplexity(password);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        error: { code: "INVALID_PASSWORD", message: validation.message },
      });
    }

    const passwordHash = await hashPassword(password);
    const created = await query(
      `INSERT INTO public.users (tenant_id, email, first_name, last_name, is_active, password_hash, created_at, updated_at)
       VALUES ($1, $2, $3, $4, true, $5, NOW(), NOW())
       RETURNING user_id, email, first_name, last_name, is_active, created_at`,
      [tenantId, String(email).trim().toLowerCase(), first_name, last_name, passwordHash]
    );

    await query(
      "INSERT INTO public.user_roles (user_id, role_id) VALUES ($1, $2) ON CONFLICT (user_id, role_id) DO NOTHING",
      [created.rows[0].user_id, roleId]
    );

    return res.status(201).json({
      success: true,
      item: { ...created.rows[0], role: roleId },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: { code: "INTERNAL_SERVER_ERROR", message: "Failed to create user" },
    });
  }
}

async function updateUser(req, res) {
  try {
    const tenantId = req.user?.tenant_id;
    const userId = req.params.id;
    const { first_name, last_name, role } = req.body || {};

    const updated = await query(
      `UPDATE public.users
       SET first_name = COALESCE($1, first_name),
           last_name = COALESCE($2, last_name),
           updated_at = NOW()
       WHERE tenant_id = $3 AND user_id = $4 AND is_active = true
       RETURNING user_id, email, first_name, last_name, is_active, created_at`,
      [first_name || null, last_name || null, tenantId, userId]
    );

    if (updated.rowCount === 0) {
      return res.status(404).json({
        success: false,
        error: { code: "NOT_FOUND", message: "User not found" },
      });
    }

    if (role) {
      const roleId = String(role).toLowerCase();
      await query("DELETE FROM public.user_roles WHERE user_id = $1", [userId]);
      await query("INSERT INTO public.user_roles (user_id, role_id) VALUES ($1, $2)", [userId, roleId]);
    }

    return res.json({ success: true, item: { ...updated.rows[0], role: role ? String(role).toLowerCase() : undefined } });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: { code: "INTERNAL_SERVER_ERROR", message: "Failed to update user" },
    });
  }
}

async function softDeleteUser(req, res) {
  try {
    const tenantId = req.user?.tenant_id;
    const userId = req.params.id;
    const deleted = await query(
      `UPDATE public.users
       SET is_active = false, updated_at = NOW()
       WHERE tenant_id = $1 AND user_id = $2 AND is_active = true
       RETURNING user_id`,
      [tenantId, userId]
    );

    if (deleted.rowCount === 0) {
      return res.status(404).json({
        success: false,
        error: { code: "NOT_FOUND", message: "User not found" },
      });
    }

    return res.json({ success: true, message: "User soft-deleted" });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: { code: "INTERNAL_SERVER_ERROR", message: "Failed to delete user" },
    });
  }
}

async function resetPassword(req, res) {
  try {
    const tenantId = req.user?.tenant_id;
    const userId = req.params.id;
    const { password } = req.body || {};

    if (!password) {
      return res.status(400).json({
        success: false,
        error: { code: "BAD_REQUEST", message: "password is required" },
      });
    }

    const validation = validatePasswordComplexity(password);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        error: { code: "INVALID_PASSWORD", message: validation.message },
      });
    }

    const passwordHash = await hashPassword(password);
    const updated = await query(
      `UPDATE public.users
       SET password_hash = $1, updated_at = NOW()
       WHERE tenant_id = $2 AND user_id = $3 AND is_active = true
       RETURNING user_id`,
      [passwordHash, tenantId, userId]
    );

    if (updated.rowCount === 0) {
      return res.status(404).json({
        success: false,
        error: { code: "NOT_FOUND", message: "User not found" },
      });
    }

    return res.json({ success: true, message: "Password reset successful" });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: { code: "INTERNAL_SERVER_ERROR", message: "Failed to reset password" },
    });
  }
}

export { listUsers, createUser, updateUser, softDeleteUser, resetPassword };

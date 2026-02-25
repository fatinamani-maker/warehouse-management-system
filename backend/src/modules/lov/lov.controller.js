import { query } from "../../db/connection.js";

function parsePositiveInt(value, fallback, max = 200) {
  const parsed = Number.parseInt(String(value ?? ""), 10);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return fallback;
  }
  return Math.min(parsed, max);
}

async function ensureLovTable() {
  await query(
    `CREATE TABLE IF NOT EXISTS public.lov_master (
      lov_id text PRIMARY KEY DEFAULT 'LOV' || LPAD(NEXTVAL('public.lov_group_seq')::text, 6, '0'),
      category text NOT NULL,
      code text NOT NULL,
      value text NOT NULL,
      tenant_id text NOT NULL,
      is_active boolean NOT NULL DEFAULT true,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now(),
      UNIQUE (tenant_id, category, code)
    )`
  );
}

async function listLov(req, res) {
  try {
    await ensureLovTable();
    const tenantId = req.user?.tenant_id;
    const page = parsePositiveInt(req.query.page, 1);
    const pageSize = parsePositiveInt(req.query.pageSize, 20);
    const offset = (page - 1) * pageSize;

    const countResult = await query(
      "SELECT COUNT(*)::int AS total FROM public.lov_master WHERE tenant_id = $1 AND is_active = true",
      [tenantId]
    );

    const rows = await query(
      `SELECT lov_id, category, code, value, tenant_id, is_active, created_at, updated_at
       FROM public.lov_master
       WHERE tenant_id = $1 AND is_active = true
       ORDER BY category, code
       LIMIT $2 OFFSET $3`,
      [tenantId, pageSize, offset]
    );

    return res.json({
      success: true,
      items: rows.rows,
      pagination: { page, pageSize, total: countResult.rows[0]?.total || 0 },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: { code: "INTERNAL_SERVER_ERROR", message: "Failed to list LOV values" },
    });
  }
}

async function createLov(req, res) {
  try {
    await ensureLovTable();
    const tenantId = req.user?.tenant_id;
    const { category, code, value } = req.body || {};

    if (!category || !code || !value) {
      return res.status(400).json({
        success: false,
        error: { code: "BAD_REQUEST", message: "category, code, value are required" },
      });
    }

    const created = await query(
      `INSERT INTO public.lov_master (category, code, value, tenant_id)
       VALUES ($1, $2, $3, $4)
       RETURNING lov_id, category, code, value, tenant_id, is_active, created_at, updated_at`,
      [String(category).trim(), String(code).trim(), String(value).trim(), tenantId]
    );

    return res.status(201).json({ success: true, item: created.rows[0] });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: { code: "INTERNAL_SERVER_ERROR", message: "Failed to create LOV value" },
    });
  }
}

async function updateLov(req, res) {
  try {
    await ensureLovTable();
    const tenantId = req.user?.tenant_id;
    const lovId = req.params.id;
    const { category, code, value } = req.body || {};

    const updated = await query(
      `UPDATE public.lov_master
       SET category = COALESCE($1, category),
           code = COALESCE($2, code),
           value = COALESCE($3, value),
           updated_at = now()
       WHERE tenant_id = $4 AND lov_id = $5 AND is_active = true
       RETURNING lov_id, category, code, value, tenant_id, is_active, created_at, updated_at`,
      [category || null, code || null, value || null, tenantId, lovId]
    );

    if (updated.rowCount === 0) {
      return res.status(404).json({
        success: false,
        error: { code: "NOT_FOUND", message: "LOV value not found" },
      });
    }

    return res.json({ success: true, item: updated.rows[0] });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: { code: "INTERNAL_SERVER_ERROR", message: "Failed to update LOV value" },
    });
  }
}

async function deleteLov(req, res) {
  try {
    await ensureLovTable();
    const tenantId = req.user?.tenant_id;
    const lovId = req.params.id;

    const deleted = await query(
      `UPDATE public.lov_master
       SET is_active = false, updated_at = now()
       WHERE tenant_id = $1 AND lov_id = $2 AND is_active = true
       RETURNING lov_id`,
      [tenantId, lovId]
    );

    if (deleted.rowCount === 0) {
      return res.status(404).json({
        success: false,
        error: { code: "NOT_FOUND", message: "LOV value not found" },
      });
    }

    return res.json({ success: true, message: "LOV value deleted" });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: { code: "INTERNAL_SERVER_ERROR", message: "Failed to delete LOV value" },
    });
  }
}

export { listLov, createLov, updateLov, deleteLov };

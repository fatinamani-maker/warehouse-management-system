import { query } from "../db/connection.js";

function parsePositiveInt(value, fallback, max = 200) {
  const parsed = Number.parseInt(String(value ?? ""), 10);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return fallback;
  }
  return Math.min(parsed, max);
}

async function listSuppliers(req, res) {
  try {
    const tenantId = req.user?.tenant_id;
    if (!tenantId) {
      return res.status(401).json({
        success: false,
        error: { code: "UNAUTHORIZED", message: "Missing tenant context" },
      });
    }

    const page = parsePositiveInt(req.query.page, 1);
    const pageSize = parsePositiveInt(req.query.pageSize, 20);
    const offset = (page - 1) * pageSize;

    const countResult = await query(
      `SELECT COUNT(*)::int AS total
       FROM public.suppliers
       WHERE tenant_id = $1`,
      [tenantId]
    );

    const result = await query(
      `SELECT supplier_id, supplier_name, status, created_at, updated_at
       FROM public.suppliers
       WHERE tenant_id = $1
       ORDER BY created_at DESC
       LIMIT $2 OFFSET $3`,
      [tenantId, pageSize, offset]
    );

    return res.json({
      success: true,
      items: result.rows,
      pagination: {
        page,
        pageSize,
        total: countResult.rows[0]?.total || 0,
      },
    });
  } catch (error) {
    console.error("[SUPPLIER] listSuppliers failed", {
      message: error.message,
      requestId: req.requestId || null,
    });
    return res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to fetch suppliers",
      },
    });
  }
}

export { listSuppliers };

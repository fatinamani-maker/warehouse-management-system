import { query } from "../db/connection.js";

function parsePositiveInt(value, fallback, max = 200) {
  const parsed = Number.parseInt(String(value ?? ""), 10);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return fallback;
  }
  return Math.min(parsed, max);
}

async function listInbound(req, res) {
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
    const warehouseId = String(req.query.warehouse_id || "").trim();

    const params = [tenantId];
    let warehouseFilterClause = "";
    if (warehouseId) {
      params.push(warehouseId);
      warehouseFilterClause = ` AND g.warehouse_id = $${params.length}`;
    }

    const countSql = `
      SELECT COUNT(*)::int AS total
      FROM public.grns g
      WHERE g.tenant_id = $1${warehouseFilterClause}
    `;
    const countResult = await query(countSql, params);

    const listParams = [...params, pageSize, offset];
    const limitPlaceholder = `$${listParams.length - 1}`;
    const offsetPlaceholder = `$${listParams.length}`;

    const listSql = `
      SELECT
        g.grn_id,
        g.asn_id,
        g.tenant_id,
        g.warehouse_id,
        w.warehouse_name,
        g.received_date,
        g.status,
        g.created_at,
        g.received_by,
        COALESCE(u.user_name, TRIM(CONCAT(COALESCE(u.first_name, ''), ' ', COALESCE(u.last_name, ''))), g.received_by) AS received_by_name,
        g.cancellation_reason,
        COUNT(gl.grn_line_id)::int AS total_lines,
        COALESCE(SUM(gl.received_qty), 0)::numeric AS total_qty
      FROM public.grns g
      LEFT JOIN public.warehouses w
        ON w.tenant_id = g.tenant_id AND w.warehouse_id = g.warehouse_id
      LEFT JOIN public.users u
        ON u.user_id = g.received_by AND u.tenant_id = g.tenant_id
      LEFT JOIN public.grn_lines gl
        ON gl.grn_id = g.grn_id AND gl.tenant_id = g.tenant_id
      WHERE g.tenant_id = $1${warehouseFilterClause}
      GROUP BY
        g.grn_id, g.asn_id, g.tenant_id, g.warehouse_id, w.warehouse_name, g.received_date,
        g.status, g.created_at, g.received_by, u.user_name, u.first_name, u.last_name, g.cancellation_reason
      ORDER BY g.created_at DESC
      LIMIT ${limitPlaceholder} OFFSET ${offsetPlaceholder}
    `;
    const result = await query(listSql, listParams);

    return res.json({
      success: true,
      data: result.rows,
      pagination: {
        page,
        pageSize,
        total: countResult.rows[0]?.total || 0,
      },
    });
  } catch (error) {
    console.error("[INBOUND] listInbound failed", {
      message: error.message,
      requestId: req.requestId || null
    });
    return res.status(500).json({
      success: false,
      error: { code: "INTERNAL_SERVER_ERROR", message: "Failed to fetch inbound list" }
    });
  }
}

async function getInboundById(req, res) {
  try {
    const tenantId = req.user?.tenant_id;
    const grnId = String(req.params.id || "").trim();

    if (!tenantId) {
      return res.status(401).json({
        success: false,
        error: { code: "UNAUTHORIZED", message: "Missing tenant context" }
      });
    }

    if (!grnId) {
      return res.status(400).json({
        success: false,
        error: { code: "BAD_REQUEST", message: "Invalid inbound id" }
      });
    }

    const headerResult = await query(
      `
        SELECT
          g.grn_id,
          g.asn_id,
          g.tenant_id,
          g.warehouse_id,
          w.warehouse_name,
          g.received_date,
          g.status,
          g.created_at,
          g.received_by,
          COALESCE(u.user_name, TRIM(CONCAT(COALESCE(u.first_name, ''), ' ', COALESCE(u.last_name, ''))), g.received_by) AS received_by_name,
          g.cancellation_reason
        FROM public.grns g
        LEFT JOIN public.warehouses w
          ON w.tenant_id = g.tenant_id AND w.warehouse_id = g.warehouse_id
        LEFT JOIN public.users u
          ON u.user_id = g.received_by AND u.tenant_id = g.tenant_id
        WHERE g.tenant_id = $1 AND g.grn_id = $2
        LIMIT 1
      `,
      [tenantId, grnId]
    );

    if (headerResult.rowCount === 0) {
      return res.status(404).json({
        success: false,
        error: { code: "NOT_FOUND", message: "Inbound not found" }
      });
    }

    const linesResult = await query(
      `
        SELECT
          gl.grn_line_id,
          gl.grn_id,
          gl.line_no,
          gl.sku_id,
          s.sku_code,
          s.description AS sku_description,
          gl.received_qty,
          gl.uom,
          gl.lot_no,
          gl.serial_no,
          gl.qc_status,
          gl.putaway_qty,
          gl.notes
        FROM public.grn_lines gl
        LEFT JOIN public.skus s
          ON s.tenant_id = gl.tenant_id AND s.sku_id = gl.sku_id
        WHERE gl.tenant_id = $1 AND gl.grn_id = $2
        ORDER BY gl.line_no ASC
      `,
      [tenantId, grnId]
    );

    return res.json({
      success: true,
      data: {
        header: headerResult.rows[0],
        lines: linesResult.rows
      }
    });
  } catch (error) {
    console.error("[INBOUND] getInboundById failed", {
      message: error.message,
      requestId: req.requestId || null
    });
    return res.status(500).json({
      success: false,
      error: { code: "INTERNAL_SERVER_ERROR", message: "Failed to fetch inbound detail" }
    });
  }
}

async function listASN(req, res) {
  return listInbound(req, res);
}

async function listGRN(req, res) {
  return listInbound(req, res);
}

export { listInbound, getInboundById, listASN, listGRN };

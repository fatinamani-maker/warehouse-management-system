// TODO: replace stub with real DB queries
const traceData = [
  {
    trackingId: "TRC001",
    sku: "SKU-001",
    serialNumber: "SN123456",
    lpn: "LPN-789",
    description: "Wireless Mouse",
    quantity: 10,
    uom: "PCS",
    warehouse: "WH-01",
    currentLocation: "RACK-A1",
    status: "STORED",
    movements: [
      {
        id: 1,
        type: "RECEIVING",
        location: "DOCK-1",
        operator: "Ali",
        timestamp: "2026-02-12T08:00:00Z",
      },
      {
        id: 2,
        type: "PUTAWAY",
        location: "RACK-A1",
        operator: "Siti",
        timestamp: "2026-02-12T09:00:00Z",
      },
    ],
  },
  {
    trackingId: "TRC002",
    sku: "SKU-002",
    serialNumber: "SN654321",
    lpn: "LPN-790",
    description: "Keyboard",
    quantity: 5,
    uom: "PCS",
    warehouse: "WH-01",
    currentLocation: "RACK-B2",
    status: "PICKED",
    movements: [
      {
        id: 1,
        type: "RECEIVED",
        location: "DOCK-2",
        operator: "Budi",
        timestamp: "2026-02-11T10:00:00Z",
      },
      {
        id: 2,
        type: "PUTAWAY",
        location: "RACK-B2",
        operator: "Rina",
        timestamp: "2026-02-11T11:00:00Z",
      },
      {
        id: 3,
        type: "PICKED",
        location: "RACK-B2",
        operator: "John",
        timestamp: "2026-02-12T14:00:00Z",
      },
    ],
  },
  {
    trackingId: "TRC003",
    sku: "SKU-003",
    serialNumber: "SN789012",
    lpn: "LPN-791",
    description: "Monitor",
    quantity: 3,
    uom: "PCS",
    warehouse: "WH-02",
    currentLocation: "PACK-01",
    status: "PACKED",
    movements: [
      {
        id: 1,
        type: "RECEIVED",
        location: "DOCK-1",
        operator: "Ali",
        timestamp: "2026-02-10T09:00:00Z",
      },
      {
        id: 2,
        type: "PUTAWAY",
        location: "RACK-C3",
        operator: "Siti",
        timestamp: "2026-02-10T10:00:00Z",
      },
      {
        id: 3,
        type: "PICKED",
        location: "RACK-C3",
        operator: "Sarah",
        timestamp: "2026-02-12T08:00:00Z",
      },
      {
        id: 4,
        type: "PACKED",
        location: "PACK-01",
        operator: "David",
        timestamp: "2026-02-12T13:00:00Z",
      },
    ],
  },
  {
    trackingId: "TRC004",
    sku: "SKU-004",
    serialNumber: "SN345678",
    lpn: "LPN-792",
    description: "USB Cable",
    quantity: 50,
    uom: "PCS",
    warehouse: "WH-01",
    currentLocation: "SHIP-02",
    status: "SHIPPED",
    movements: [
      {
        id: 1,
        type: "RECEIVED",
        location: "DOCK-3",
        operator: "Budi",
        timestamp: "2026-02-09T08:00:00Z",
      },
      {
        id: 2,
        type: "PUTAWAY",
        location: "RACK-D1",
        operator: "Rina",
        timestamp: "2026-02-09T09:00:00Z",
      },
      {
        id: 3,
        type: "PICKED",
        location: "RACK-D1",
        operator: "John",
        timestamp: "2026-02-11T07:00:00Z",
      },
      {
        id: 4,
        type: "PACKED",
        location: "PACK-02",
        operator: "Sarah",
        timestamp: "2026-02-11T12:00:00Z",
      },
      {
        id: 5,
        type: "SHIPPED",
        location: "SHIP-02",
        operator: "Ali",
        timestamp: "2026-02-12T16:00:00Z",
      },
    ],
  },
  {
    trackingId: "TRC005",
    sku: "SKU-005",
    serialNumber: "SN901234",
    lpn: "LPN-793",
    description: "HDMI Cable",
    quantity: 20,
    uom: "PCS",
    warehouse: "WH-02",
    currentLocation: "RACK-E2",
    status: "STORED",
    movements: [
      {
        id: 1,
        type: "RECEIVED",
        location: "DOCK-2",
        operator: "Siti",
        timestamp: "2026-02-13T08:00:00Z",
      },
      {
        id: 2,
        type: "PUTAWAY",
        location: "RACK-E2",
        operator: "Budi",
        timestamp: "2026-02-13T09:30:00Z",
      },
    ],
  },
];

function searchTrace(req, res) {
  // TODO: replace stub with real DB queries
  const { code } = req.query;

  if (!code) {
    return res.status(400).json({
      success: false,
      message: "Search code is required",
    });
  }

  const results = traceData.filter(
    (item) =>
      item.trackingId.includes(code) ||
      item.sku.includes(code) ||
      item.serialNumber.includes(code) ||
      item.lpn.includes(code)
  );

  if (results.length === 0) {
    return res.status(404).json({
      success: false,
      message: "Item not found",
    });
  }

  return res.status(200).json({
    success: true,
    payload: {
      count: results.length,
      items: results,
    },
  });
}

function getTraceById(req, res) {
  // TODO: replace stub with real DB queries
  const { trackingId } = req.params;

  const trace = traceData.find((item) => item.trackingId === trackingId);

  if (!trace) {
    return res.status(404).json({
      success: false,
      message: "Tracking ID not found",
    });
  }

  return res.status(200).json({
    success: true,
    payload: trace,
  });
}

function getTraceHistory(req, res) {
  // TODO: replace stub with real DB queries
  const { trackingId } = req.params;

  const trace = traceData.find((item) => item.trackingId === trackingId);

  if (!trace) {
    return res.status(404).json({
      success: false,
      message: "Tracking ID not found",
    });
  }

  return res.status(200).json({
    success: true,
    payload: trace.movements,
  });
}

function getTraceTimeline(req, res) {
  // TODO: replace stub with real DB queries
  const { trackingId } = req.params;

  const trace = traceData.find((item) => item.trackingId === trackingId);

  if (!trace) {
    return res.status(404).json({
      success: false,
      message: "Tracking ID not found",
    });
  }

  const timeline = trace.movements.map((movement) => ({
    status: movement.type,
    location: movement.location,
    operator: movement.operator,
    timestamp: movement.timestamp,
  }));

  return res.status(200).json({
    success: true,
    payload: timeline,
  });
}

function getTraceEvents(req, res) {
  // TODO: replace stub with real DB queries
  const { mode, page = 1, pageSize = 10, warehouse_id } = req.query;
  const pageNum = Number(page);
  const pageSizeNum = Number(pageSize);

  return res.status(200).json({
    success: true,
    page: pageNum,
    pageSize: pageSizeNum,
    total: 2,
    data: [
      {
        event_id: "EVT0001",
        warehouse_id: warehouse_id || "WH000001",
        mode: mode || "global",
        description: "Item received",
        created_at: new Date().toISOString(),
      },
      {
        event_id: "EVT0002",
        warehouse_id: warehouse_id || "WH000001",
        mode: mode || "global",
        description: "Item putaway",
        created_at: new Date(Date.now() - 3600000).toISOString(),
      },
    ],
  });
}

export { searchTrace, getTraceById, getTraceHistory, getTraceTimeline, getTraceEvents };

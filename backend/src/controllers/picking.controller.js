function listPickingTasks(req, res) {
  // TODO: replace stub with real DB queries
  const page = parseInt(req.query.page || "1", 10);
  const pageSize = parseInt(req.query.pageSize || "10", 10);

  return res.status(200).json({
    success: true,
    payload: {
      page,
      pageSize,
      total: 2,
      items: [
        {
          id: "PICK001",
          orderNo: "SO-001",
          status: "Pending",
          priority: "High",
          assignedTo: null,
          totalLines: 3,
        },
        {
          id: "PICK002",
          orderNo: "SO-002",
          status: "In Progress",
          priority: "Normal",
          assignedTo: "John",
          totalLines: 5,
        },
      ],
    },
  });
}

function getPickingById(req, res) {
  // TODO: replace stub with real DB queries
  const { id } = req.params;

  return res.status(200).json({
    success: true,
    payload: {
      id: id || "PICK001",
      orderNo: "SO-001",
      customerName: "Acme Corp",
      status: "Pending",
      priority: "High",
      assignedTo: null,
      createdDate: new Date().toISOString(),
      totalLines: 3,
    },
  });
}

function getPickingLines(req, res) {
  // TODO: replace stub with real DB queries
  const { id } = req.params;

  return res.status(200).json({
    success: true,
    payload: {
      pickingId: id || "PICK001",
      lines: [
        {
          lineNo: 1,
          sku: "SKU-001",
          productName: "Wireless Mouse",
          location: "A-01-01",
          requiredQty: 10,
          pickedQty: 4,
        },
        {
          lineNo: 2,
          sku: "SKU-002",
          productName: "Keyboard",
          location: "B-02-02",
          requiredQty: 5,
          pickedQty: 5,
        },
      ],
    },
  });
}

function listPickingOperators(_req, res) {
  // TODO: replace stub with real DB queries
  return res.status(200).json({
    success: true,
    payload: {
      operators: [
        { id: "OP001", name: "John" },
        { id: "OP002", name: "Sarah" },
      ],
    },
  });
}

export { listPickingTasks, getPickingById, getPickingLines, listPickingOperators };

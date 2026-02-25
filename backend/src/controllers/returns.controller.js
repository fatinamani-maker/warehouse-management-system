function listReturns(req, res) {
  // TODO: replace stub with real DB queries
  const page = Number(req.query.page ?? 1);
  const pageSize = Number(req.query.pageSize ?? 200);

  return res.status(200).json({
    success: true,
    payload: {
      page,
      pageSize,
      total: 2,
      items: [
        {
          id: "RET001",
          orderId: "SO1001",
          reason: "Damaged",
          status: "Pending",
          createdDate: "2026-02-10",
        },
        {
          id: "RET002",
          orderId: "SO1002",
          reason: "Wrong Item",
          status: "Approved",
          createdDate: "2026-02-11",
        },
      ],
    },
  });
}

function getReturnById(req, res) {
  // TODO: replace stub with real DB queries
  return res.status(200).json({
    success: true,
    payload: {
      id: req.params.id,
      orderId: "SO1001",
      reason: "Damaged",
      status: "Pending",
      createdDate: "2026-02-10",
      lines: [
        {
          sku: "SKU-001",
          qty: 2,
          disposition: "quarantine",
        },
      ],
    },
  });
}

export { listReturns, getReturnById };

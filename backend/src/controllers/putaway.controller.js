function listPutaway(_req, res) {
  // TODO: replace stub with real DB queries
  return res.status(200).json({
    success: true,
    payload: {
      items: [
        {
          id: "PUT-001",
          status: "pending",
          sku: "SKU-001",
          suggestedBin: "A-01-01",
        },
        {
          id: "PUT-002",
          status: "in_progress",
          sku: "SKU-002",
          suggestedBin: "B-03-02",
        },
      ],
      total: 2,
    },
  });
}

function getPutawayById(req, res) {
  // TODO: replace stub with real DB queries
  return res.status(200).json({
    success: true,
    payload: {
      id: req.params.id,
      status: "pending",
      sku: "SKU-001",
      qty: 10,
      suggestedBin: "A-01-01",
    },
  });
}

export { listPutaway, getPutawayById };

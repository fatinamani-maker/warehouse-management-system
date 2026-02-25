function listInventory(req, res) {
  // TODO: replace stub with real DB queries
  const page = parseInt(req.query.page || "1", 10);
  const pageSize = parseInt(req.query.pageSize || "10", 10);

  return res.status(200).json({
    success: true,
    payload: {
      page,
      pageSize,
      total: 3,
      items: [
        {
          id: "INV001",
          sku: "SKU-001",
          productName: "Wireless Mouse",
          location: "A-01-01",
          quantity: 120,
          status: "Available",
        },
        {
          id: "INV002",
          sku: "SKU-002",
          productName: "Keyboard",
          location: "B-02-03",
          quantity: 45,
          status: "Low Stock",
        },
      ],
    },
  });
}

function getInventoryById(req, res) {
  // TODO: replace stub with real DB queries
  const { id } = req.params;

  return res.status(200).json({
    success: true,
    payload: {
      id: id || "INV001",
      sku: "SKU-001",
      productName: "Wireless Mouse",
      location: "A-01-01",
      quantity: 120,
      reservedQty: 10,
      status: "Available",
      lastUpdated: new Date().toISOString(),
    },
  });
}

function getInventorySummary(_req, res) {
  // TODO: replace stub with real DB queries
  return res.status(200).json({
    success: true,
    payload: {
      totalSKUs: 150,
      totalQuantity: 12500,
      lowStockItems: 8,
      outOfStockItems: 2,
    },
  });
}

export { listInventory, getInventoryById, getInventorySummary };

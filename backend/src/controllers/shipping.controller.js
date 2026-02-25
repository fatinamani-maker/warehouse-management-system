function listShipments(req, res) {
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
          id: "SHIP001",
          orderNo: "SO-001",
          customerName: "ABC Sdn Bhd",
          carrier: "DHL",
          trackingNo: "DHL123456",
          status: "Shipped",
          shippedDate: "2026-02-13",
        },
        {
          id: "SHIP002",
          orderNo: "SO-002",
          customerName: "XYZ Trading",
          carrier: "FedEx",
          trackingNo: "FDX789101",
          status: "Pending",
          shippedDate: null,
        },
      ],
    },
  });
}

function getShipmentById(req, res) {
  // TODO: replace stub with real DB queries
  const { id } = req.params;

  return res.status(200).json({
    success: true,
    payload: {
      id: id || "SHIP001",
      orderNo: "SO-001",
      customerName: "ABC Sdn Bhd",
      carrier: "DHL",
      trackingNo: "DHL123456",
      status: "Shipped",
      shippedDate: "2026-02-13",
      deliveryAddress: "123 Jalan Merdeka, Kuala Lumpur 50150, Malaysia",
      totalBoxes: 3,
      totalWeight: 15.5,
    },
  });
}

function getShipmentTracking(req, res) {
  // TODO: replace stub with real DB queries
  const { id } = req.params;

  return res.status(200).json({
    success: true,
    payload: {
      shipmentId: id || "SHIP001",
      trackingNo: "DHL123456",
      carrier: "DHL",
      history: [
        {
          status: "Shipment Created",
          location: "Warehouse",
          date: "2026-02-13 09:00",
        },
        {
          status: "In Transit",
          location: "Kuala Lumpur Hub",
          date: "2026-02-13 14:30",
        },
      ],
    },
  });
}

function listCarriers(_req, res) {
  // TODO: replace stub with real DB queries
  return res.status(200).json({
    success: true,
    payload: {
      carriers: [
        { id: "C001", name: "DHL" },
        { id: "C002", name: "FedEx" },
        { id: "C003", name: "J&T" },
      ],
    },
  });
}

export { listShipments, getShipmentById, getShipmentTracking, listCarriers };

function listPackingTasks(req, res) {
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
          id: "PACK001",
          orderNo: "SO-001",
          customerName: "ABC Sdn Bhd",
          status: "Pending",
          packedBy: null,
          totalBoxes: 0,
        },
        {
          id: "PACK002",
          orderNo: "SO-002",
          customerName: "XYZ Trading",
          status: "In Progress",
          packedBy: "Sarah",
          totalBoxes: 2,
        },
      ],
    },
  });
}

function getPackingById(req, res) {
  // TODO: replace stub with real DB queries
  const { id } = req.params;

  return res.status(200).json({
    success: true,
    payload: {
      id: id || "PACK001",
      orderNo: "SO-001",
      customerName: "ABC Sdn Bhd",
      status: "Pending",
      packedBy: null,
      createdDate: new Date().toISOString(),
      totalBoxes: 0,
      totalItems: 5,
    },
  });
}

function getPackingBoxes(req, res) {
  // TODO: replace stub with real DB queries
  const { id } = req.params;

  return res.status(200).json({
    success: true,
    payload: {
      packingId: id || "PACK001",
      boxes: [
        {
          boxNo: "BOX-001",
          weight: 2.5,
          length: 30,
          width: 20,
          height: 15,
          status: "Sealed",
        },
        {
          boxNo: "BOX-002",
          weight: 1.8,
          length: 25,
          width: 18,
          height: 12,
          status: "Open",
        },
      ],
    },
  });
}

function listPackingOperators(_req, res) {
  // TODO: replace stub with real DB queries
  return res.status(200).json({
    success: true,
    payload: {
      operators: [
        { id: "OP001", name: "Sarah" },
        { id: "OP002", name: "David" },
      ],
    },
  });
}

export { listPackingTasks, getPackingById, getPackingBoxes, listPackingOperators };

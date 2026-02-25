function listPutawayTasks(req, res) {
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
          id: "PUT001",
          taskNo: "PT-001",
          location: "A-01-01",
          status: "Pending",
          operator: null,
        },
        {
          id: "PUT002",
          taskNo: "PT-002",
          location: "B-02-01",
          status: "In Progress",
          operator: "John",
        },
      ],
    },
  });
}

function listPutawayOperators(_req, res) {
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

export { listPutawayTasks, listPutawayOperators };

function listRMA(_req, res) {
  // TODO: replace stub with real DB queries
  return res.status(200).json({
    success: true,
    data: [
      {
        id: "RMA001",
        customer: "Customer A",
        status: "Pending",
        createdDate: "2026-02-11",
      },
      {
        id: "RMA002",
        customer: "Customer B",
        status: "Confirmed",
        createdDate: "2026-02-12",
      },
    ],
  });
}

export { listRMA };

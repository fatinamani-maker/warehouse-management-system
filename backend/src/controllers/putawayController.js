import * as putawayService from "../services/putawayService.js";
import { sendSuccess } from "../utils/response.js";
import { parsePagination } from "../utils/pagination.js";
import { sendListResponse } from "./helpers.js";

function listTasks(req, res) {
  const result = putawayService.listTasks(req.context, {
    ...parsePagination(req.query),
    status: req.query.status,
    assignee: req.query.assignee,
  });

  return sendListResponse(res, req, result);
}

function startTask(req, res) {
  const data = putawayService.startTask(req.context, req.params.id);
  return sendSuccess(res, req, data);
}

function processScan(req, res) {
  const data = putawayService.processScan(req.context, req.body);
  return sendSuccess(res, req, data);
}

function completeTask(req, res) {
  const data = putawayService.completeTask(req.context, req.params.id);
  return sendSuccess(res, req, data);
}

function listPutawayOperators(_req, res) {
  // TODO: replace stub with real DB queries
  return res.status(200).json([
    { user_id: "USR001", user_name: "John Doe" },
    { user_id: "USR002", user_name: "Jane Smith" },
  ]);
}

function getPutawayTaskById(req, res) {
  // TODO: replace stub with real DB queries
  return res.status(200).json({
    task_id: req.params.id,
    grn_id: "GRN001",
    sku_id: "SKU001",
    qty: 10,
    source_location: "DOCK-01",
    suggested_bin: "A-01-01",
    actual_bin_code: "A-01-01",
    priority: "high",
    status: "pending",
    assigned_to_user_id: "USR001",
    assigned_to_user_name: "John Doe",
    updated_at: "2026-02-12T09:00:00.000Z",
    started_at: null,
    completed_at: null,
    device_type: "rf",
    scan_method: "barcode",
    epc_expected_count: 10,
    epc_confirmed_count: 10,
    validation_result: "matched",
    exception_reason: null,
    execution: {
      assigned_to: "John Doe",
      started_at: null,
      completed_at: null,
      actual_bin: "A-01-01",
      device_type: "rf",
    },
    evidence_summary: {
      scan_method: "barcode",
      epc_expected_count: 10,
      epc_confirmed_count: 10,
      validation_result: "matched",
      exception_reason: null,
    },
  });
}

function getPutawayTaskHistory(req, res) {
  // TODO: replace stub with real DB queries
  return res.status(200).json([
    {
      event_id: "PUTEVT001",
      task_id: req.params.id,
      event_type: "assigned",
      event_payload: { assigned_to: "USR001" },
      created_by: "USR000",
      created_at: "2026-02-12T09:10:00.000Z",
    },
    {
      event_id: "PUTEVT002",
      task_id: req.params.id,
      event_type: "recomputed_bin",
      event_payload: { suggested_bin: "A-01-01" },
      created_by: "USR000",
      created_at: "2026-02-12T09:15:00.000Z",
    },
  ]);
}

function assignPutawayTaskStub(req, res) {
  // TODO: replace stub with real DB queries
  return res.status(200).json({
    success: true,
    message: "Task assigned successfully (stub)",
    task: {
      task_id: req.params.id,
      assigned_to_user_id: req.body?.assignedToUserId || "USR001",
      assigned_to_user_name: "John Doe",
      status: "pending",
    },
  });
}

function recomputePutawayBinStub(req, res) {
  // TODO: replace stub with real DB queries
  return res.status(200).json({
    success: true,
    message: "Suggested bin recomputed successfully (stub)",
    task: {
      task_id: req.params.id,
      suggested_bin: "A-01-01",
      status: "pending",
    },
  });
}

function markPutawayTaskExceptionStub(req, res) {
  // TODO: replace stub with real DB queries
  return res.status(200).json({
    success: true,
    message: "Task marked as exception (stub)",
    task: {
      task_id: req.params.id,
      status: "exception",
      exception_reason: req.body?.reason || "Manual exception",
    },
  });
}

export {
  listTasks,
  startTask,
  processScan,
  completeTask,
  listPutawayOperators,
  getPutawayTaskById,
  getPutawayTaskHistory,
  assignPutawayTaskStub,
  recomputePutawayBinStub,
  markPutawayTaskExceptionStub,
};

import express from "express";
import { requireRole } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import { listTasksSchema, idSchema, scanSchema } from "../../validators/putawayValidators.js";
import {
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
} from "../../controllers/putawayController.js";

const router = express.Router();

router.get("/putaway/tasks", requireRole(["superadmin", "hqadmin", "storemanager"]), validate(listTasksSchema), listTasks);
router.post("/putaway/tasks/:id/start", requireRole(["superadmin", "hqadmin", "storemanager"]), validate(idSchema), startTask);
router.post("/putaway/scan", requireRole(["superadmin", "hqadmin", "storemanager"]), validate(scanSchema), processScan);
router.post("/putaway/tasks/:id/complete", requireRole(["superadmin", "hqadmin", "storemanager"]), validate(idSchema), completeTask);

// Compatibility aliases for frontend paths under /api/putaway-tasks
router.get("/putaway-tasks", requireRole(["superadmin", "hqadmin", "storemanager"]), validate(listTasksSchema), listTasks);
router.get("/putaway-tasks/operators", requireRole(["superadmin", "hqadmin", "storemanager"]), listPutawayOperators);
router.get("/putaway-tasks/:id", requireRole(["superadmin", "hqadmin", "storemanager"]), validate(idSchema), getPutawayTaskById);
router.get("/putaway-tasks/:id/history", requireRole(["superadmin", "hqadmin", "storemanager"]), validate(idSchema), getPutawayTaskHistory);
router.post("/putaway-tasks/:id/assign", requireRole(["superadmin", "hqadmin", "storemanager"]), validate(idSchema), assignPutawayTaskStub);
router.post("/putaway-tasks/:id/recompute-bin", requireRole(["superadmin", "hqadmin", "storemanager"]), validate(idSchema), recomputePutawayBinStub);
router.post("/putaway-tasks/:id/mark-exception", requireRole(["superadmin", "hqadmin", "storemanager"]), validate(idSchema), markPutawayTaskExceptionStub);

export default router;

import express from "express";
import { listPickingTasks, getPickingById, getPickingLines, listPickingOperators } from "../../controllers/picking.controller.js";

const router = express.Router();

router.get("/", listPickingTasks);
router.get("/operators", listPickingOperators);
router.get("/:id/lines", getPickingLines);
router.get("/:id", getPickingById);

export default router;

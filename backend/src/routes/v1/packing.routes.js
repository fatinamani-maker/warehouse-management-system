import express from "express";
import { listPackingTasks, getPackingById, getPackingBoxes, listPackingOperators } from "../../controllers/packing.controller.js";

const router = express.Router();

router.get("/", listPackingTasks);
router.get("/operators", listPackingOperators);
router.get("/:id/boxes", getPackingBoxes);
router.get("/:id", getPackingById);

export default router;

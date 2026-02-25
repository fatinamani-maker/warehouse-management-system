import express from "express";
import { listInventory, getInventoryById, getInventorySummary } from "../../controllers/inventory.controller.js";

const router = express.Router();

router.get("/", listInventory);
router.get("/summary", getInventorySummary);
router.get("/:id", getInventoryById);

export default router;

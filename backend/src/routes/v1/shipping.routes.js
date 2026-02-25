import express from "express";
import { listShipments, getShipmentById, getShipmentTracking, listCarriers } from "../../controllers/shipping.controller.js";

const router = express.Router();

router.get("/", listShipments);
router.get("/carriers", listCarriers);
router.get("/:id/tracking", getShipmentTracking);
router.get("/:id", getShipmentById);

export default router;

import express from "express";
import authRoutes from "./authRoutes.js";
import masterDataRoutes from "./masterDataRoutes.js";
import legacyInboundRoutes from "./inboundRoutes.js";
import inboundRoutes from "./inbound.routes.js";
import putawayRoutes from "./putaway.routes.js";
import putawayTasksRoutes from "./putawayTasks.routes.js";
import legacyPutawayRoutes from "./putawayRoutes.js";
import outboundRoutes from "./outboundRoutes.js";
import inventoryRoutes from "./inventory.routes.js";
import pickingRoutes from "./picking.routes.js";
import packingRoutes from "./packing.routes.js";
import shippingRoutes from "./shipping.routes.js";
import traceRoutes from "./trace.routes.js";
import returnsRoutes from "./returns.routes.js";
import legacyRmaRoutes from "./rmaRoutes.js";
import rmaRoutes from "./rma.routes.js";

const router = express.Router();

router.use(authRoutes);
router.use(masterDataRoutes);
router.use("/inbound", inboundRoutes);
router.use("/returns", returnsRoutes);
router.use("/rma", rmaRoutes);
router.use(legacyInboundRoutes);
router.use("/putaway", putawayRoutes);
router.use("/putaway-tasks", putawayTasksRoutes);
router.use(legacyPutawayRoutes);
router.use(outboundRoutes);
router.use("/inventory", inventoryRoutes);
router.use("/picking", pickingRoutes);
router.use("/packing", packingRoutes);
router.use("/shipping", shippingRoutes);
router.use("/trace", traceRoutes);
router.use(legacyRmaRoutes);

export default router;

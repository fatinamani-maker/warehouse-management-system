import express from "express";
import { searchTrace, getTraceById, getTraceHistory, getTraceTimeline, getTraceEvents } from "../../controllers/trace.controller.js";

const router = express.Router();

router.get("/search", searchTrace);
router.get("/events", getTraceEvents);
router.get("/:trackingId/history", getTraceHistory);
router.get("/:trackingId/timeline", getTraceTimeline);
router.get("/:trackingId", getTraceById);

export default router;

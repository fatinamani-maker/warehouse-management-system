import express from "express";
import { getPutawayById, listPutaway } from "../../controllers/putaway.controller.js";

const router = express.Router();

router.get("/list", listPutaway);
router.get("/:id", getPutawayById);

export default router;

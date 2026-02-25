import express from "express";
import { listRMA } from "../../controllers/rma.controller.js";

const router = express.Router();

router.get("/", listRMA);

export default router;

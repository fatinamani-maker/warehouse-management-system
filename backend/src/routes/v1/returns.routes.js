import express from "express";
import { getReturnById, listReturns } from "../../controllers/returns.controller.js";

const router = express.Router();

router.get("/", listReturns);
router.get("/:id", getReturnById);

export default router;

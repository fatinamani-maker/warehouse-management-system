import express from "express";
import { listPutawayTasks, listPutawayOperators } from "../../controllers/putawayTasks.controller.js";

const router = express.Router();

router.get("/", listPutawayTasks);
router.get("/operators", listPutawayOperators);

export default router;

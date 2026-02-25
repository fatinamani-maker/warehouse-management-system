import express from "express";
import { listInbound, getInboundById, listASN, listGRN } from "../../controllers/inbound.controller.js";
import { verifyClerkJwt } from "../../middlewares/auth.js";
import { authorizeRoles } from "../../../middleware/rbacMiddleware.js";

const router = express.Router();

router.use(verifyClerkJwt);

router.get("/", authorizeRoles("admin", "storemanager", "hqadmin", "superadmin"), listInbound);
router.get("/asn", authorizeRoles("admin", "storemanager", "hqadmin", "superadmin"), listASN);
router.get("/grn", authorizeRoles("admin", "storemanager", "hqadmin", "superadmin"), listGRN);
router.get("/:id", authorizeRoles("admin", "storemanager", "hqadmin", "superadmin"), getInboundById);

export default router;

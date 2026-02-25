import express from "express";
import { listSuppliers } from "../controllers/supplier.controller.js";
import { authorizeRoles } from "../../middleware/rbacMiddleware.js";

const router = express.Router();

router.get(
  "/suppliers",
  authorizeRoles("admin", "hqadmin", "superadmin"),
  listSuppliers
);

export default router;

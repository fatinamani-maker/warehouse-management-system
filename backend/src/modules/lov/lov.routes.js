import express from "express";
import { body, param, query as queryValidator, validationResult } from "express-validator";
import { authorizeRoles } from "../../../middleware/rbacMiddleware.js";
import { createLov, deleteLov, listLov, updateLov } from "./lov.controller.js";

const router = express.Router();

function validate(req, res, next) {
  const errors = validationResult(req);
  if (errors.isEmpty()) {
    return next();
  }
  return res.status(400).json({
    success: false,
    error: {
      code: "VALIDATION_ERROR",
      message: "Invalid request payload",
      details: errors.array(),
    },
  });
}

router.get(
  "/",
  authorizeRoles("admin", "storemanager", "hqadmin", "superadmin"),
  [
    queryValidator("page").optional().isInt({ min: 1 }),
    queryValidator("pageSize").optional().isInt({ min: 1, max: 200 }),
    validate,
  ],
  listLov
);

router.post(
  "/",
  authorizeRoles("admin", "hqadmin", "superadmin"),
  [
    body("category").isString().trim().isLength({ min: 1 }),
    body("code").isString().trim().isLength({ min: 1 }),
    body("value").isString().trim().isLength({ min: 1 }),
    validate,
  ],
  createLov
);

router.put(
  "/:id",
  authorizeRoles("admin", "hqadmin", "superadmin"),
  [
    param("id").isString().matches(/^LOV\d{6}$/),
    body("category").optional().isString().trim().isLength({ min: 1 }),
    body("code").optional().isString().trim().isLength({ min: 1 }),
    body("value").optional().isString().trim().isLength({ min: 1 }),
    validate,
  ],
  updateLov
);

router.delete(
  "/:id",
  authorizeRoles("admin", "hqadmin", "superadmin"),
  [param("id").isString().matches(/^LOV\d{6}$/), validate],
  deleteLov
);

export default router;

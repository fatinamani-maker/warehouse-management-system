import express from "express";
import { body, param, query as queryValidator, validationResult } from "express-validator";
import { authorizeRoles } from "../../../middleware/rbacMiddleware.js";
import {
  createUser,
  listUsers,
  resetPassword,
  softDeleteUser,
  updateUser,
} from "./users.controller.js";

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
  authorizeRoles("admin", "hqadmin", "superadmin"),
  [queryValidator("page").optional().isInt({ min: 1 }), queryValidator("pageSize").optional().isInt({ min: 1, max: 200 }), validate],
  listUsers
);

router.post(
  "/",
  authorizeRoles("admin", "hqadmin", "superadmin"),
  [
    body("email").isEmail(),
    body("first_name").isString().trim().isLength({ min: 1 }),
    body("last_name").isString().trim().isLength({ min: 1 }),
    body("role").optional().isString(),
    body("password").isString().isLength({ min: 8 }),
    validate,
  ],
  createUser
);

router.put(
  "/:id",
  authorizeRoles("admin", "hqadmin", "superadmin"),
  [
    param("id").isString().matches(/^USR\d{6}$/),
    body("first_name").optional().isString().trim().isLength({ min: 1 }),
    body("last_name").optional().isString().trim().isLength({ min: 1 }),
    body("role").optional().isString(),
    validate,
  ],
  updateUser
);

router.patch(
  "/:id/reset-password",
  authorizeRoles("admin", "hqadmin", "superadmin"),
  [param("id").isString().matches(/^USR\d{6}$/), body("password").isString().isLength({ min: 8 }), validate],
  resetPassword
);

router.delete(
  "/:id",
  authorizeRoles("admin", "hqadmin", "superadmin"),
  [param("id").isString().matches(/^USR\d{6}$/), validate],
  softDeleteUser
);

export default router;

import express from "express";
import jwt from "jsonwebtoken";
import { verifyClerkJwt } from "../middlewares/auth.js";

const router = express.Router();

/**
 * Clerk → System JWT sync
 */
router.post("/sync", verifyClerkJwt, async (req, res) => {
  try {
    // Clerk user info is available from verifyClerkJwt middleware
    const clerkUser = req.user;

    if (!clerkUser) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // TODO: fetch user from DB using clerkUser.sub
    // For now mock user (replace with real DB lookup)

    const payload = {
      user_id: "USR000001",
      email: clerkUser.email || "user@example.com",
      role_id: "superadmin", // lowercase (rule 11)
      tenant_id: "TNT000001",
      tenant_name: "Main Tenant",
    };

    const token = jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: "8h" }
    );

    return res.status(200).json({ token });

  } catch (error) {
    console.error("Auth sync error"); // password masked (rule 13)
    return res.status(500).json({ message: "Internal server error" });
  }
});

/**
 * Logout
 */
router.post("/logout", verifyClerkJwt, (req, res) => {
  return res.status(200).json({ message: "Logged out successfully" });
});

export default router;
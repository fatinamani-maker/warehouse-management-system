import bcrypt from "bcryptjs";
import { query as dbQuery } from "../db/connection.js";
import { ApiError } from "../utils/errors.js";

export async function authenticateUser(_email, _password, _tenantId = null) {
  throw new ApiError(501, "CLERK_ONLY_AUTH", "Password login is disabled. Use Clerk authentication.");
}

export async function hashPassword(password) {
  if (!password || password.length < 8) {
    throw new ApiError(400, "VALIDATION_ERROR", "Password must be at least 8 characters long");
  }
  return bcrypt.hash(password, 10);
}

export function generateAccessToken(_payload) {
  throw new ApiError(501, "CLERK_ONLY_AUTH", "Custom access token generation is disabled. Use Clerk tokens.");
}

export function generateRefreshToken(_payload) {
  throw new ApiError(501, "CLERK_ONLY_AUTH", "Custom refresh token generation is disabled. Use Clerk tokens.");
}

export async function refreshAccessToken(_refreshToken) {
  throw new ApiError(501, "CLERK_ONLY_AUTH", "Custom refresh flow is disabled. Use Clerk session refresh.");
}

export async function getActiveUserById(userId) {
  if (!userId) {
    throw new ApiError(400, "VALIDATION_ERROR", "userId is required");
  }

  const result = await dbQuery(
    "SELECT user_id, email, tenant_id FROM public.users WHERE user_id = $1 AND is_active = true LIMIT 1",
    [userId]
  );

  return result.rows[0] || null;
}

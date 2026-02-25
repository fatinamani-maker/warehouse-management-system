import { createRemoteJWKSet, jwtVerify } from "jose";
import { ApiError } from "../utils/errors.js";
console.log("JWKS URL:", process.env.CLERK_JWKS_URL);

let cachedJwks;

function parseCsv(value) {
  if (!value || typeof value !== "string") return [];
  return value.split(",").map((v) => v.trim()).filter(Boolean);
}

function parseRoles(value) {
  return parseCsv(value).map((role) => role.toLowerCase());
}

function parsePermissions(value) {
  return parseCsv(value);
}

function resolveTenantFromClaims(payload) {
  return payload.org_id || payload.tenant_id || null;
}

function resolveRolesFromClaims(payload) {
  if (Array.isArray(payload.roles)) {
    return payload.roles.map((r) => String(r).toLowerCase());
  }

  if (typeof payload.roles === "string") {
    return parseRoles(payload.roles);
  }

  if (typeof payload.role === "string" && payload.role.trim()) {
    return [payload.role.trim().toLowerCase()];
  }

  return [];
}

function resolvePermissionsFromClaims(payload) {
  if (Array.isArray(payload.permissions)) {
    return payload.permissions.map((p) => String(p));
  }

  if (typeof payload.permissions === "string") {
    return parsePermissions(payload.permissions);
  }

  return [];
}

function getJwks() {
  if (cachedJwks) return cachedJwks;

  const jwksUrl = process.env.CLERK_JWKS_URL;
  if (!jwksUrl) {
    throw new ApiError(
      500,
      "AUTH_CONFIG_ERROR",
      "Missing CLERK_JWKS_URL environment configuration"
    );
  }

  cachedJwks = createRemoteJWKSet(new URL(jwksUrl));
  return cachedJwks;
}

export async function verifyClerkJwt(req, _res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new ApiError(
        401,
        "UNAUTHORIZED",
        "Missing or invalid Authorization header"
      );
    }

    const token = authHeader.slice("Bearer ".length).trim();
    if (!token) {
      throw new ApiError(401, "UNAUTHORIZED", "Bearer token is missing");
    }

    const issuer = process.env.JWT_ISSUER;
    const audience = process.env.JWT_AUDIENCE;

    const verifyOptions = {
      algorithms: ["RS256"],
      ...(issuer ? { issuer } : {}),
      ...(audience ? { audience } : {}),
    };

    const { payload } = await jwtVerify(token, getJwks(), verifyOptions);

    const userId = payload.sub ? String(payload.sub) : "";
    const tenantId = resolveTenantFromClaims(payload);
    const roles = resolveRolesFromClaims(payload);
    const permissions = resolvePermissionsFromClaims(payload);

    if (!userId) {
      throw new ApiError(
        401,
        "INVALID_TOKEN",
        "Token must include user and tenant context"
      );
    }

    req.context = {
      ...req.context,
      userId,
      tenantId: String(tenantId),
      roles,
      permissions,
    };

    req.user = {
      user_id: userId,
      tenant_id: String(tenantId),
      role: roles[0] || "readonly",
    };

    req.session = {
      user_id: userId,
      role_id: roles[0] || null,
      tenant_id: String(tenantId),
      warehouse_id: null,
    };

    req.tenant_id = String(tenantId);

    return next();
  } catch (error) {
    return next(
      error instanceof ApiError
        ? error
        : new ApiError(
            401,
            "INVALID_TOKEN",
            "Unable to verify Clerk JWT"
          )
    );
  }
}

export function requireRole(allowedRoles = []) {
  const normalizedAllowed = allowedRoles.map((r) =>
    String(r).toLowerCase()
  );

  return (req, _res, next) => {
    if (!normalizedAllowed.length) return next();

    const contextRoles = Array.isArray(req.context?.roles)
      ? req.context.roles.map((r) => String(r).toLowerCase())
      : [];

    const authorized = normalizedAllowed.some((role) =>
      contextRoles.includes(role)
    );

    if (!authorized) {
      return next(
        new ApiError(
          403,
          "FORBIDDEN",
          "Insufficient role to access this resource"
        )
      );
    }

    return next();
  };
}

export function requirePermission(requiredPermissions = []) {
  return (req, _res, next) => {
    if (!requiredPermissions.length) return next();

    const permissions = Array.isArray(req.context?.permissions)
      ? req.context.permissions.map((p) => String(p))
      : [];

    const hasAll = requiredPermissions.every((p) =>
      permissions.includes(p)
    );

    if (!hasAll) {
      return next(
        new ApiError(
          403,
          "FORBIDDEN",
          "Missing required permission"
        )
      );
    }

    return next();
  };
}

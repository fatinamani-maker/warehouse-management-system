import { verifyClerkJwt } from "../middlewares/auth.js";

const roleAliases = {
  superadmin: "superadmin",
  hqadmin: "hqadmin",
  storemanager: "storemanager",
  storeoperator: "storeoperator",
  warehouseadmin: "storemanager",
  warehousemanager: "storemanager",
  storekeeper: "storeoperator",
  warehouseclerk: "storeoperator",
  auditor: "auditor",
  readonly: "readonly",
};

function normalizeRoleId(roleId) {
  const normalized = String(roleId || "readonly").toLowerCase();
  return roleAliases[normalized] || "readonly";
}

function sessionMiddleware(req, res, next) {
  return verifyClerkJwt(req, res, next);
}

export { normalizeRoleId, roleAliases, sessionMiddleware };

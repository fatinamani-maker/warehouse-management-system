function authorizeRoles(...allowedRoles) {
  const normalizedAllowed = allowedRoles.map((role) => String(role).toLowerCase());

  return (req, res, next) => {
    const role = String(req.user?.role || "").toLowerCase();
    if (!role) {
      return res.status(401).json({
        success: false,
        error: {
          code: "UNAUTHORIZED",
          message: "Role not found in request context",
        },
      });
    }

    if (!normalizedAllowed.includes(role)) {
      return res.status(403).json({
        success: false,
        error: {
          code: "FORBIDDEN",
          message: "Access denied",
        },
      });
    }

    return next();
  };
}

export { authorizeRoles };

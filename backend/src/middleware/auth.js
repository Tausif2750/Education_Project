import jwt from "jsonwebtoken";
import User from "../models/User.js";

export async function requireAuth(req, res, next) {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Authentication required" });
  }

  try {
    const token = authorization.slice(7);
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    req.userRecord = await User.findById(req.user.sub);
    if (!req.userRecord || req.userRecord.disabled || (req.user.version ?? 0) !== req.userRecord.sessionVersion)
      return res.status(401).json({ message: "Account no longer exists" });
    return next();
  } catch {
    return res
      .status(401)
      .json({ message: "Invalid or expired authentication token" });
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.userRecord?.role)) {
      return res
        .status(403)
        .json({
          message: "This account does not have permission for this action",
        });
    }
    return next();
  };
}

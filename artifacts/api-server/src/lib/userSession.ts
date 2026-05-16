import { type Request, type Response, type NextFunction } from "express";
import crypto from "crypto";

export function generateToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

export function requireUser(req: Request, res: Response, next: NextFunction): void {
  if (req.session?.userId) { next(); return; }
  res.status(401).json({ error: "Authentication required." });
}

export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const role = req.session?.userRole ?? "";
    if (!roles.includes(role)) {
      res.status(403).json({ error: "Insufficient permissions." });
      return;
    }
    next();
  };
}

declare module "express-session" {
  interface SessionData {
    // Customer session
    userId:   number;
    userRole: string;
    // Shared between admin and user
    email:    string;
    // Admin session
    adminId:  string;
    role:     string;
  }
}

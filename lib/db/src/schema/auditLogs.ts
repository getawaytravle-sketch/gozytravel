import { pgTable, serial, integer, varchar, text, timestamp, index } from "drizzle-orm/pg-core";

export const auditLogsTable = pgTable("audit_logs", {
  id:        serial("id").primaryKey(),
  userId:    integer("user_id"),
  email:     text("email"),
  action:    varchar("action", { length: 60 }).notNull(),
  ip:        text("ip"),
  userAgent: text("user_agent"),
  metadata:  text("metadata"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => [
  index("audit_logs_user_id_idx").on(t.userId),
  index("audit_logs_email_idx").on(t.email),
  index("audit_logs_action_idx").on(t.action),
  index("audit_logs_created_at_idx").on(t.createdAt),
]);

export type AuditLog = typeof auditLogsTable.$inferSelect;

export const AUDIT_ACTIONS = {
  SIGNUP:                   "signup",
  LOGIN_SUCCESS:            "login_success",
  LOGIN_FAILED:             "login_failed",
  LOGIN_BLOCKED:            "login_blocked",
  LOGOUT:                   "logout",
  PASSWORD_RESET_REQUESTED: "password_reset_requested",
  PASSWORD_RESET_COMPLETED: "password_reset_completed",
  EMAIL_VERIFIED:           "email_verified",
} as const;

export type AuditAction = typeof AUDIT_ACTIONS[keyof typeof AUDIT_ACTIONS];

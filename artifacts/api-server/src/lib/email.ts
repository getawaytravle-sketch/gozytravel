import { Resend } from "resend";
import { logger } from "./logger";

const FROM = "Gozy Travel <noreply@gozytravel.com>";
const BASE_URL = process.env["NEXT_PUBLIC_APP_URL"] ?? "https://gozytravel.com";

function getClient(): Resend {
  const key = process.env["RESEND_API_KEY"];
  if (!key) {
    logger.warn("RESEND_API_KEY is not set — emails will not be delivered");
    return new Resend("re_placeholder");
  }
  return new Resend(key);
}

export async function sendVerificationEmail(email: string, name: string, token: string): Promise<void> {
  const link = `${BASE_URL}/auth/verify-email?token=${token}`;
  try {
    await getClient().emails.send({
      from: FROM,
      to: email,
      subject: "Verify your Gozy Travel account",
      html: `
        <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:32px 24px;background:#fff;">
          <div style="margin-bottom:24px;">
            <span style="background:#0057B8;color:#fff;font-weight:700;font-size:16px;padding:6px 14px;border-radius:8px;">Gozy Travel</span>
          </div>
          <h1 style="font-size:22px;font-weight:700;color:#0f172a;margin:0 0 8px;">Welcome, ${name || "traveler"}!</h1>
          <p style="color:#475569;margin:0 0 24px;line-height:1.6;">Please verify your email address to activate your account and start exploring the world.</p>
          <a href="${link}" style="display:inline-block;background:#0057B8;color:#fff;font-weight:600;font-size:14px;padding:12px 28px;border-radius:10px;text-decoration:none;">Verify Email Address</a>
          <p style="color:#94a3b8;font-size:12px;margin-top:24px;line-height:1.5;">This link expires in 24 hours. If you didn't create an account, you can safely ignore this email.<br>Or paste: ${link}</p>
        </div>
      `,
    });
    logger.info({ email }, "email: verification sent");
  } catch (err) {
    logger.error({ err, email }, "email: failed to send verification");
  }
}

export async function sendPasswordResetEmail(email: string, name: string, token: string): Promise<void> {
  const link = `${BASE_URL}/auth/reset-password?token=${token}`;
  try {
    await getClient().emails.send({
      from: FROM,
      to: email,
      subject: "Reset your Gozy Travel password",
      html: `
        <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:32px 24px;background:#fff;">
          <div style="margin-bottom:24px;">
            <span style="background:#0057B8;color:#fff;font-weight:700;font-size:16px;padding:6px 14px;border-radius:8px;">Gozy Travel</span>
          </div>
          <h1 style="font-size:22px;font-weight:700;color:#0f172a;margin:0 0 8px;">Reset your password</h1>
          <p style="color:#475569;margin:0 0 24px;line-height:1.6;">Hi ${name || "there"}, we received a request to reset your password. Click below to set a new one.</p>
          <a href="${link}" style="display:inline-block;background:#0057B8;color:#fff;font-weight:600;font-size:14px;padding:12px 28px;border-radius:10px;text-decoration:none;">Reset Password</a>
          <p style="color:#94a3b8;font-size:12px;margin-top:24px;line-height:1.5;">This link expires in 1 hour. If you didn't request a reset, your account is safe — no action needed.<br>Or paste: ${link}</p>
        </div>
      `,
    });
    logger.info({ email }, "email: password reset sent");
  } catch (err) {
    logger.error({ err, email }, "email: failed to send reset");
  }
}

export async function sendVerificationCode(email: string, code: string): Promise<void> {
  try {
    await getClient().emails.send({
      from: FROM,
      to: email,
      subject: `${code} — Your Gozy Travel verification code`,
      html: `
        <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:32px 24px;background:#fff;">
          <div style="margin-bottom:24px;">
            <span style="background:#0057B8;color:#fff;font-weight:700;font-size:16px;padding:6px 14px;border-radius:8px;">Gozy Travel</span>
          </div>
          <h1 style="font-size:22px;font-weight:700;color:#0f172a;margin:0 0 8px;">Your verification code</h1>
          <p style="color:#475569;margin:0 0 24px;line-height:1.6;">Use the code below to verify your email address. It expires in <strong>10 minutes</strong>.</p>
          <div style="background:#f1f5f9;border:2px dashed #cbd5e1;border-radius:12px;padding:20px 32px;text-align:center;margin:0 0 24px;">
            <span style="font-size:40px;font-weight:800;letter-spacing:0.18em;color:#0057B8;font-variant-numeric:tabular-nums;">${code}</span>
          </div>
          <p style="color:#94a3b8;font-size:12px;margin:0;line-height:1.5;">If you didn't request this, you can safely ignore this email. Never share this code with anyone.</p>
        </div>
      `,
    });
    logger.info({ email }, "email: verification code sent");
  } catch (err) {
    logger.error({ err, email }, "email: failed to send verification code");
  }
}

export async function sendAdminPasswordResetEmail(email: string, resetLink: string): Promise<void> {
  try {
    await getClient().emails.send({
      from: FROM,
      to: email,
      subject: "[Gozy Travel Admin] Password Reset Request",
      html: `
        <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:32px 24px;background:#060a14;color:#e2e8f0;">
          <div style="margin-bottom:28px;display:flex;align-items:center;gap:10px;">
            <div style="background:linear-gradient(135deg,#0057B8,#0080ff);border-radius:10px;padding:6px 14px;display:inline-block;">
              <span style="color:#fff;font-weight:700;font-size:15px;">Gozy Travel</span>
            </div>
            <span style="color:#475569;font-size:11px;letter-spacing:0.1em;text-transform:uppercase;font-weight:600;">Admin Portal</span>
          </div>
          <h1 style="font-size:20px;font-weight:700;color:#f1f5f9;margin:0 0 8px;">Admin Password Reset</h1>
          <p style="color:#94a3b8;margin:0 0 24px;line-height:1.7;font-size:14px;">
            A password reset was requested for this admin account. If you made this request, click the button below to set a new password.
          </p>
          <a href="${resetLink}"
            style="display:inline-block;background:linear-gradient(135deg,#0057B8,#0080ff);color:#fff;font-weight:600;font-size:14px;padding:13px 30px;border-radius:10px;text-decoration:none;letter-spacing:0.01em;">
            Reset Admin Password
          </a>
          <div style="margin-top:28px;padding:16px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:10px;">
            <p style="color:#fbbf24;font-size:12px;margin:0 0 6px;font-weight:600;">⚠ Security Notice</p>
            <p style="color:#94a3b8;font-size:12px;margin:0;line-height:1.6;">
              This link expires in <strong style="color:#e2e8f0;">1 hour</strong> and can only be used once.<br>
              If you did not request this reset, your account is safe — no action is needed.<br>
              All admin access is monitored and logged.
            </p>
          </div>
          <p style="color:#475569;font-size:11px;margin-top:24px;line-height:1.5;">
            Or copy this link:<br>
            <span style="color:#64748b;word-break:break-all;">${resetLink}</span>
          </p>
        </div>
      `,
    });
    logger.info({ email }, "email: admin password reset sent");
  } catch (err) {
    logger.error({ err, email }, "email: failed to send admin reset");
  }
}

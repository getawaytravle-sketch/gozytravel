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

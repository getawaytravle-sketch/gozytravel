import { Resend } from "resend";
import { logger } from "./logger";

const FROM     = process.env["EMAIL_FROM"] ?? "Gozy Travel <noreply@gozytravel.com>";
const BASE_URL = process.env["NEXT_PUBLIC_APP_URL"] ?? "https://gozytravel.com";

function getClient(): Resend {
  const key = process.env["RESEND_API_KEY"];
  if (!key) {
    logger.warn("RESEND_API_KEY is not set — emails will not be delivered");
    return new Resend("re_placeholder");
  }
  return new Resend(key);
}

const isAr = (locale?: string): boolean => locale?.startsWith("ar") === true;

// ── Shared HTML shell ─────────────────────────────────────────────────────────

function shell(content: string, rtl: boolean): string {
  const dir  = rtl ? "rtl" : "ltr";
  const lang = rtl ? "ar"  : "en";
  const year = new Date().getFullYear();
  return `<!DOCTYPE html>
<html lang="${lang}" dir="${dir}">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>Gozy Travel</title>
</head>
<body style="margin:0;padding:0;background:#eef2f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#eef2f7;padding:36px 16px;">
<tr><td align="center">
<table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:520px;">

<!-- Logo -->
<tr><td style="padding:0 0 24px;text-align:center;">
  <img src="${BASE_URL}/images/gozy-logo.png" alt="Gozy Travel" width="200"
    style="display:block;margin:0 auto;height:auto;max-width:200px;border:0;" />
</td></tr>

<!-- Card -->
<tr><td style="background:#ffffff;border-radius:18px;padding:40px 36px;box-shadow:0 2px 16px rgba(0,0,0,0.08);text-align:${rtl ? "right" : "left"};">
  ${content}
</td></tr>

<!-- Footer -->
<tr><td style="padding:22px 4px 0;text-align:center;color:#94a3b8;font-size:11px;line-height:1.7;">
  &copy; ${year} Gozy Travel &nbsp;&bull;&nbsp;
  <a href="mailto:support@gozytravel.com" style="color:#94a3b8;text-decoration:none;">support@gozytravel.com</a>
  <br>gozytravel.com
</td></tr>

</table>
</td></tr>
</table>
</body>
</html>`;
}

function btn(href: string, label: string, rtl: boolean): string {
  const align = rtl ? "right" : "left";
  return `
<table cellpadding="0" cellspacing="0" border="0" style="margin-top:28px;">
<tr><td align="${align}">
  <a href="${href}" style="display:inline-block;background:linear-gradient(135deg,#0057B8 0%,#0080ff 100%);color:#ffffff;font-weight:600;font-size:14px;padding:14px 32px;border-radius:10px;text-decoration:none;letter-spacing:-0.01em;">${label}</a>
</td></tr>
</table>`;
}

function otpBox(code: string): string {
  return `
<div style="background:#f0f6ff;border:2px dashed #bfdbfe;border-radius:14px;padding:22px 32px;text-align:center;margin:24px 0;">
  <span style="font-size:42px;font-weight:800;letter-spacing:0.2em;color:#0057B8;font-variant-numeric:tabular-nums;">${code}</span>
</div>`;
}

function divider(): string {
  return `<div style="border-top:1px solid #e2e8f0;margin:28px 0;"></div>`;
}

function fallback(url: string, rtl: boolean): string {
  const label = rtl
    ? "أو انسخ الرابط التالي:"
    : "Or copy this link:";
  return `
<p style="color:#94a3b8;font-size:11px;margin-top:24px;line-height:1.6;">
  ${label}<br>
  <span style="word-break:break-all;color:#64748b;">${url}</span>
</p>`;
}

// ── Welcome email (sent on signup — includes verification link) ───────────────

export async function sendWelcomeEmail(
  email: string,
  name:  string,
  verifyToken?: string,
  locale?: string,
): Promise<void> {
  const link = verifyToken ? `${BASE_URL}/auth/verify-email?token=${verifyToken}` : undefined;
  const rtl  = isAr(locale);

  const subjectEn = verifyToken ? "Welcome to Gozy Travel ✈️ — please verify your email" : "Welcome to Gozy Travel ✈️";
  const subjectAr = verifyToken ? "مرحبًا بك في جوزي ترافل ✈️ — تحقق من بريدك الإلكتروني" : "مرحبًا بك في جوزي ترافل ✈️";

  const contentEn = `
<h1 style="font-size:22px;font-weight:700;color:#0f172a;margin:0 0 12px;">Welcome to Gozy Travel</h1>
<p style="color:#475569;font-size:14px;margin:0 0 4px;line-height:1.7;">
  Hi ${name || "there"}! Your account has been created successfully.
  ${link
    ? " One last step — verify your email address to unlock flight search, hotel bookings, and your personal dashboard."
    : " You can now book flights and hotels easily and manage your bookings from your personal dashboard."
  }
</p>
${link ? btn(link, "Verify Email Address", false) : ""}
${divider()}
<p style="color:#94a3b8;font-size:12px;margin:0;line-height:1.6;">
  ${link
    ? "This link expires in <strong>24 hours</strong>. If you didn't create an account, you can safely ignore this email."
    : "If you didn't create this account, please contact us at <a href='mailto:support@gozytravel.com' style='color:#94a3b8;'>support@gozytravel.com</a>."
  }
</p>
${link ? fallback(link, false) : ""}`;

  const contentAr = `
<h1 style="font-size:22px;font-weight:700;color:#0f172a;margin:0 0 12px;">أهلاً بك في جوزي ترافل</h1>
<p style="color:#475569;font-size:14px;margin:0 0 4px;line-height:1.9;">
  مرحباً ${name || ""}! تم إنشاء حسابك بنجاح.
  ${link
    ? " خطوة أخيرة — تحقق من بريدك الإلكتروني لتفعيل حسابك والوصول إلى البحث عن رحلات جوية وحجوزات فندقية ولوحة التحكم الخاصة بك."
    : " يمكنك الآن حجز الرحلات والفنادق وإدارة حجوزاتك بسهولة."
  }
</p>
${link ? btn(link, "تحقق من عنوان البريد الإلكتروني", true) : ""}
${divider()}
<p style="color:#94a3b8;font-size:12px;margin:0;line-height:1.7;">
  ${link
    ? "ينتهي هذا الرابط خلال <strong>24 ساعة</strong>. إذا لم تقم بإنشاء حساب، يمكنك تجاهل هذه الرسالة بأمان."
    : "إذا لم تقم بإنشاء هذا الحساب، يرجى التواصل معنا على <a href='mailto:support@gozytravel.com' style='color:#94a3b8;'>support@gozytravel.com</a>."
  }
</p>
${link ? fallback(link, true) : ""}`;

  try {
    await getClient().emails.send({
      from:    FROM,
      to:      email,
      subject: rtl ? subjectAr : subjectEn,
      html:    shell(rtl ? contentAr : contentEn, rtl),
    });
    logger.info({ email, locale }, "email: welcome sent");
  } catch (err) {
    logger.error({ err, email }, "email: failed to send welcome");
  }
}

// ── Verification email (re-send flow) ─────────────────────────────────────────

export async function sendVerificationEmail(
  email:  string,
  name:   string,
  token:  string,
  locale?: string,
): Promise<void> {
  const link = `${BASE_URL}/auth/verify-email?token=${token}`;
  const rtl  = isAr(locale);

  const subjectEn = "Verify your Gozy Travel account";
  const subjectAr = "تحقق من حساب جوزي للسفر الخاص بك";

  const contentEn = `
<h1 style="font-size:20px;font-weight:700;color:#0f172a;margin:0 0 8px;">Verify your email</h1>
<p style="color:#475569;font-size:14px;margin:0;line-height:1.7;">
  Hi ${name || "there"}, click the button below to verify your email address and activate your Gozy Travel account.
</p>
${btn(link, "Verify Email Address", false)}
${divider()}
<p style="color:#94a3b8;font-size:12px;margin:0;line-height:1.6;">
  This link expires in <strong>24 hours</strong>. If you didn't request this, you can safely ignore this email.
</p>
${fallback(link, false)}`;

  const contentAr = `
<h1 style="font-size:20px;font-weight:700;color:#0f172a;margin:0 0 8px;">تأكيد عنوان بريدك الإلكتروني</h1>
<p style="color:#475569;font-size:14px;margin:0;line-height:1.9;">
  مرحباً ${name || "هناك"}، انقر على الزر أدناه لتأكيد بريدك الإلكتروني وتفعيل حساب جوزي للسفر.
</p>
${btn(link, "تأكيد البريد الإلكتروني", true)}
${divider()}
<p style="color:#94a3b8;font-size:12px;margin:0;line-height:1.7;">
  ينتهي هذا الرابط خلال <strong>24 ساعة</strong>. إذا لم تطلب ذلك، يمكنك تجاهل هذه الرسالة.
</p>
${fallback(link, true)}`;

  try {
    await getClient().emails.send({
      from:    FROM,
      to:      email,
      subject: rtl ? subjectAr : subjectEn,
      html:    shell(rtl ? contentAr : contentEn, rtl),
    });
    logger.info({ email, locale }, "email: verification sent");
  } catch (err) {
    logger.error({ err, email }, "email: failed to send verification");
  }
}

// ── Password reset email ──────────────────────────────────────────────────────

export async function sendPasswordResetEmail(
  email:  string,
  name:   string,
  token:  string,
  locale?: string,
): Promise<void> {
  const link = `${BASE_URL}/auth/reset-password?token=${token}`;
  const rtl  = isAr(locale);

  const subjectEn = "Reset Your Password - Gozy Travel";
  const subjectAr = "إعادة تعيين كلمة المرور - جوزي ترافل";

  const contentEn = `
<h1 style="font-size:20px;font-weight:700;color:#0f172a;margin:0 0 16px;">Reset Your Password</h1>
<p style="color:#475569;font-size:14px;margin:0 0 6px;line-height:1.7;">Hello ${name || "there"},</p>
<p style="color:#475569;font-size:14px;margin:0 0 6px;line-height:1.7;">We received a request to reset your password.</p>
<p style="color:#475569;font-size:14px;margin:0 0 4px;line-height:1.7;">Click the button below to create a new password.</p>
${btn(link, "Reset Password", false)}
${divider()}
<div style="background:#fffbeb;border:1px solid #fde68a;border-radius:10px;padding:14px 18px;">
  <p style="color:#92400e;font-size:12px;margin:0;font-weight:600;">Security notice</p>
  <p style="color:#78350f;font-size:12px;margin:6px 0 0;line-height:1.6;">
    This link expires in <strong>15 minutes</strong> and can only be used once.<br>
    If you did not request this, you can safely ignore this email.
  </p>
</div>
${fallback(link, false)}`;

  const contentAr = `
<h1 style="font-size:20px;font-weight:700;color:#0f172a;margin:0 0 16px;">إعادة تعيين كلمة المرور</h1>
<p style="color:#475569;font-size:14px;margin:0 0 6px;line-height:1.9;">مرحبًا ${name || ""},</p>
<p style="color:#475569;font-size:14px;margin:0 0 6px;line-height:1.9;">تلقينا طلبًا لإعادة تعيين كلمة المرور الخاصة بحسابك.</p>
<p style="color:#475569;font-size:14px;margin:0 0 4px;line-height:1.9;">اضغط على الزر أدناه لإنشاء كلمة مرور جديدة.</p>
${btn(link, "إعادة تعيين كلمة المرور", true)}
${divider()}
<div style="background:#fffbeb;border:1px solid #fde68a;border-radius:10px;padding:14px 18px;">
  <p style="color:#92400e;font-size:12px;margin:0;font-weight:600;">تنبيه أمني</p>
  <p style="color:#78350f;font-size:12px;margin:6px 0 0;line-height:1.7;">
    ينتهي الرابط خلال <strong>15 دقيقة</strong> ولا يمكن استخدامه إلا مرة واحدة.<br>
    إذا لم تطلب هذا الإجراء، يمكنك تجاهل الرسالة بأمان.
  </p>
</div>
${fallback(link, true)}`;

  try {
    await getClient().emails.send({
      from:    FROM,
      to:      email,
      subject: rtl ? subjectAr : subjectEn,
      html:    shell(rtl ? contentAr : contentEn, rtl),
    });
    logger.info({ email, locale }, "email: password reset sent");
  } catch (err) {
    logger.error({ err, email }, "email: failed to send reset");
  }
}

// ── OTP verification code ─────────────────────────────────────────────────────

export async function sendVerificationCode(
  email:  string,
  code:   string,
  locale?: string,
): Promise<void> {
  const rtl = isAr(locale);

  const subjectEn = `${code} — Your Gozy Travel verification code`;
  const subjectAr = `${code} — رمز التحقق الخاص بك | Gozy Travel`;

  const contentEn = `
<h1 style="font-size:20px;font-weight:700;color:#0f172a;margin:0 0 8px;">Your verification code</h1>
<p style="color:#475569;font-size:14px;margin:0;line-height:1.7;">
  Use the code below to verify your email address. It expires in <strong>10 minutes</strong>.
</p>
${otpBox(code)}
<p style="color:#94a3b8;font-size:12px;margin:0;line-height:1.6;">
  Never share this code with anyone. Gozy Travel staff will never ask for your code.
</p>`;

  const contentAr = `
<h1 style="font-size:20px;font-weight:700;color:#0f172a;margin:0 0 8px;">رمز التحقق الخاص بك</h1>
<p style="color:#475569;font-size:14px;margin:0;line-height:1.9;">
  استخدم الرمز أدناه للتحقق من عنوان بريدك الإلكتروني. ينتهي صلاحيته خلال <strong>10 دقائق</strong>.
</p>
${otpBox(code)}
<p style="color:#94a3b8;font-size:12px;margin:0;line-height:1.7;">
  لا تشارك هذا الرمز مع أي شخص. لن يطلب منك فريق جوزي للسفر رمزك في أي وقت.
</p>`;

  try {
    await getClient().emails.send({
      from:    FROM,
      to:      email,
      subject: rtl ? subjectAr : subjectEn,
      html:    shell(rtl ? contentAr : contentEn, rtl),
    });
    logger.info({ email, locale }, "email: verification code sent");
  } catch (err) {
    logger.error({ err, email }, "email: failed to send verification code");
  }
}

// ── Admin password reset (always English — admin portal) ──────────────────────

export async function sendAdminPasswordResetEmail(
  email:     string,
  resetLink: string,
): Promise<void> {
  try {
    await getClient().emails.send({
      from:    FROM,
      to:      email,
      subject: "[Gozy Travel Admin] Password Reset Request",
      html: `<!DOCTYPE html>
<html lang="en" dir="ltr">
<head><meta charset="utf-8"/><title>Gozy Travel Admin</title></head>
<body style="margin:0;padding:0;background:#060a14;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#060a14;padding:36px 16px;">
<tr><td align="center">
<table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:520px;">

<!-- Header -->
<tr><td style="padding:0 0 20px;">
  <span style="display:inline-block;background:linear-gradient(135deg,#0057B8,#0080ff);border-radius:10px;padding:7px 18px;color:#fff;font-weight:700;font-size:15px;">Gozy Travel</span>
  <span style="display:inline-block;margin-left:10px;color:#475569;font-size:11px;letter-spacing:0.08em;text-transform:uppercase;font-weight:600;vertical-align:middle;">Admin Portal</span>
</td></tr>

<!-- Card -->
<tr><td style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:36px;">
  <h1 style="font-size:20px;font-weight:700;color:#f1f5f9;margin:0 0 8px;">Admin Password Reset</h1>
  <p style="color:#94a3b8;font-size:14px;margin:0 0 28px;line-height:1.7;">
    A password reset was requested for this admin account. If you made this request, click below to set a new password.
  </p>
  <table cellpadding="0" cellspacing="0" border="0"><tr>
    <td style="background:linear-gradient(135deg,#0057B8,#0080ff);border-radius:10px;padding:0;">
      <a href="${resetLink}" style="display:block;padding:13px 30px;color:#fff;text-decoration:none;font-weight:600;font-size:14px;">Reset Admin Password</a>
    </td>
  </tr></table>
  <div style="margin:28px 0;border-top:1px solid rgba(255,255,255,0.08);"></div>
  <div style="background:rgba(251,191,36,0.08);border:1px solid rgba(251,191,36,0.2);border-radius:10px;padding:14px 18px;">
    <p style="color:#fbbf24;font-size:12px;margin:0 0 6px;font-weight:600;">⚠ Security Notice</p>
    <p style="color:#94a3b8;font-size:12px;margin:0;line-height:1.6;">
      This link expires in <strong style="color:#e2e8f0;">1 hour</strong> and can only be used once.<br>
      If you did not request this reset, your account is safe — no action needed.<br>
      All admin access is monitored and logged.
    </p>
  </div>
  <p style="color:#475569;font-size:11px;margin-top:20px;line-height:1.5;word-break:break-all;">
    Or paste: <span style="color:#64748b;">${resetLink}</span>
  </p>
</td></tr>

<!-- Footer -->
<tr><td style="padding:20px 0 0;text-align:center;color:#475569;font-size:11px;">
  &copy; ${new Date().getFullYear()} Gozy Travel &bull; support@gozytravel.com
</td></tr>

</table>
</td></tr>
</table>
</body>
</html>`,
    });
    logger.info({ email }, "email: admin password reset sent");
  } catch (err) {
    logger.error({ err, email }, "email: failed to send admin reset");
  }
}

// ── sendOTPEmail — canonical alias for sendVerificationCode ───────────────────
export const sendOTPEmail = sendVerificationCode;

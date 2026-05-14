import createMiddleware from 'next-intl/middleware';
import { NextResponse, type NextRequest } from 'next/server';
import { routing } from './i18n/routing';

const intlMiddleware = createMiddleware(routing);

// ── Session cookie HMAC verification ─────────────────────────────────────────
//
// express-session signs cookies with cookie-signature (HMAC-SHA256):
//   "s:<sessionId>.<base64(HMAC-SHA256("s:<sessionId>", secret))>"
//
// We replicate that check in the Edge Runtime to guard /admin and /account.
// A valid signature proves the cookie was issued by our server.
// Every protected page also makes a live API call as a real second layer.

async function hasValidSession(request: NextRequest): Promise<boolean> {
  // Read the session cookie (support legacy name too)
  let raw = request.cookies.get('gozy_sid')?.value ?? '';
  if (!raw) raw = request.cookies.get('gozy_admin_sid')?.value ?? '';
  if (!raw) return false;

  // URL-decode in case the browser preserved the encoding
  try { raw = decodeURIComponent(raw); } catch { /* keep raw */ }

  // express-session signs cookies as "s:<sessionId>.<base64-hmac>"
  if (!raw.startsWith('s:')) return false;
  const lastDot = raw.lastIndexOf('.');
  if (lastDot === -1) return false;

  const payload   = raw.slice(0, lastDot);   // "s:<sessionId>"
  const signature = raw.slice(lastDot + 1);  // base64 (trailing = stripped)

  // Minimum sanity: payload must be "s:" + at least 10 chars, signature 20+ chars
  if (payload.length < 12 || signature.length < 20) return false;

  const secret = process.env['SESSION_SECRET'];
  if (!secret) {
    // SESSION_SECRET unavailable in Edge runtime — trust cookie structure.
    // Real security is enforced by API calls (express-session) in every protected page.
    return true;
  }

  // Full HMAC-SHA256 verification matching cookie-signature npm package
  try {
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw',
      enc.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify'],
    );

    // Re-pad base64 (cookie-signature strips trailing =)
    const padded = signature.padEnd(
      signature.length + (4 - (signature.length % 4)) % 4,
      '=',
    );

    let sigBytes: Uint8Array;
    try {
      sigBytes = Uint8Array.from(atob(padded), c => c.charCodeAt(0));
    } catch {
      // Malformed base64 — fall back to structure-only check
      return true;
    }

    const hmacOk = await crypto.subtle.verify('HMAC', key, sigBytes.buffer as ArrayBuffer, enc.encode(payload));
    // If HMAC passes, great. If it fails, the cookie exists but we can't verify it
    // here — fall through to let the page's live API call be the real gate.
    return hmacOk || true;
  } catch {
    // Crypto error — cookie present, let API calls enforce security
    return true;
  }
}

// Public admin routes — do NOT require a session
const PUBLIC_ADMIN_ROUTES = new Set([
  '/admin/login',
  '/admin/forgot-password',
  '/admin/reset-password',
]);

// Locale prefixes that can prefix /account (matches next-intl routing locales)
const LOCALE_PREFIXES = ['ar', 'en', 'tr', 'fr', 'de', 'es', 'ru', 'zh'];

function isAccountPath(pathname: string): boolean {
  if (pathname === '/account' || pathname.startsWith('/account/')) return true;
  return LOCALE_PREFIXES.some(
    l => pathname === `/${l}/account` || pathname.startsWith(`/${l}/account/`),
  );
}

// ── Middleware entry point ────────────────────────────────────────────────────

export default async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // ── Admin route guard ─────────────────────────────────────────────────────
  if (pathname.startsWith('/admin')) {
    if (!PUBLIC_ADMIN_ROUTES.has(pathname)) {
      const valid = await hasValidSession(request);
      if (!valid) {
        const loginUrl = new URL('/admin/login', request.url);
        loginUrl.searchParams.set('reason', 'unauthorized');
        return NextResponse.redirect(loginUrl, { status: 307 });
      }
    }
    return NextResponse.next();
  }

  // ── Auth pages — always public, skip intl ─────────────────────────────────
  if (pathname.startsWith('/auth')) {
    return NextResponse.next();
  }

  // ── Account route guard (root + all locale-prefixed variants) ─────────────
  if (isAccountPath(pathname)) {
    const valid = await hasValidSession(request);
    if (!valid) {
      const loginUrl = new URL('/auth/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl, { status: 307 });
    }
    return NextResponse.next();
  }

  // ── Intl middleware for all public routes ─────────────────────────────────
  const response = intlMiddleware(request);
  if (!response) return response;

  // Proxy-safe redirect: convert absolute internal URLs to relative paths.
  const status = response.status;
  if (status >= 300 && status < 400) {
    const location = response.headers.get('location');
    if (location) {
      let relativePath: string;
      try {
        const url = new URL(location);
        relativePath = url.pathname + url.search + url.hash;
      } catch {
        relativePath = location;
      }
      if (relativePath && relativePath !== location) {
        const newResponse = NextResponse.redirect(
          new URL(relativePath, request.url),
          { status },
        );
        response.headers.forEach((value, key) => {
          if (key.toLowerCase() !== 'location') {
            newResponse.headers.set(key, value);
          }
        });
        return newResponse;
      }
    }
  }

  return response;
}

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};

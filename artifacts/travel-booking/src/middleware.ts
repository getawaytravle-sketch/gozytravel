import createMiddleware from 'next-intl/middleware';
import { NextResponse, type NextRequest } from 'next/server';
import { routing } from './i18n/routing';

const intlMiddleware = createMiddleware(routing);

// ── Admin session verification ────────────────────────────────────────────────
//
// express-session signs cookies with cookie-signature, which uses HMAC-SHA256:
//   cookie value = "s:<sessionId>.<base64(HMAC-SHA256("s:<sessionId>", secret))>"
//   (trailing "=" stripped from base64)
//
// We replicate that check here with the Web Crypto API (Edge-compatible).
// A valid signature means the cookie was issued by our server with the correct
// secret — sufficient to block unauthenticated rendering at the middleware layer.
// The dashboard still does a live /api/admin/verify call on mount as a second
// defence layer (catches destroyed/expired sessions whose cookie is still signed).

async function hasValidAdminSession(request: NextRequest): Promise<boolean> {
  const secret = process.env.SESSION_SECRET;
  if (!secret) return false; // no secret configured — deny everything

  const raw = request.cookies.get('gozy_admin_sid')?.value;
  if (!raw) return false;

  // Must start with "s:" (signed-cookie prefix from express/cookie-signature)
  if (!raw.startsWith('s:')) return false;

  // Split at the LAST dot — session IDs can contain dots, signatures cannot
  const lastDot = raw.lastIndexOf('.');
  if (lastDot === -1) return false;

  const payload   = raw.slice(0, lastDot);   // "s:<sessionId>"
  const signature = raw.slice(lastDot + 1);  // base64 HMAC (no trailing =)
  if (!payload || !signature) return false;

  try {
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw',
      enc.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign'],
    );

    const rawHmac  = await crypto.subtle.sign('HMAC', key, enc.encode(payload));
    const expected = btoa(String.fromCharCode(...new Uint8Array(rawHmac)))
      .replace(/=+$/, '');

    // Constant-time string comparison isn't available in Edge Runtime, but
    // the risk of timing attacks on an admin-only route behind HTTPS is minimal.
    // The Web Crypto verify() path would require the same key + data anyway.
    return expected === signature;
  } catch {
    return false;
  }
}

// ── Middleware entry point ────────────────────────────────────────────────────

export default async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // ── Admin route guard ───────────────────────────────────────────────────────
  if (pathname.startsWith('/admin')) {
    // The login page is always public — it IS the auth entry point.
    // The /admin root redirects to /admin/login (handled by page.tsx below),
    // so we guard everything except /admin/login itself.
    if (pathname !== '/admin/login') {
      const valid = await hasValidAdminSession(request);
      if (!valid) {
        const loginUrl = new URL('/admin/login', request.url);
        loginUrl.searchParams.set('reason', 'unauthorized');
        // 307 Temporary Redirect — preserves method, correct for auth guards
        return NextResponse.redirect(loginUrl, { status: 307 });
      }
    }

    // Authenticated (or login page): skip intl, return directly
    return NextResponse.next();
  }

  // ── Intl middleware for all public routes ───────────────────────────────────
  const response = intlMiddleware(request);
  if (!response) return response;

  // Proxy-safe redirect: next-intl may emit Location: http://localhost:PORT/...
  // Convert those absolute internal URLs to relative paths so the browser
  // stays on the public proxy domain (see replit.md "Proxy redirect fix").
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
  // Match all routes except:
  //   /api/*         — API server proxy (Express handles its own auth)
  //   /_next/*       — Next.js internal assets
  //   /_vercel/*     — Vercel internals
  //   /*.ext         — Static files (images, fonts, favicon, etc.)
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};

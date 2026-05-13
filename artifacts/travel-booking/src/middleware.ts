import createMiddleware from 'next-intl/middleware';
import { NextResponse, type NextRequest } from 'next/server';
import { routing } from './i18n/routing';

const intlMiddleware = createMiddleware(routing);

// ── Session cookie HMAC verification ─────────────────────────────────────────
//
// express-session signs cookies with cookie-signature (HMAC-SHA256):
//   "s:<sessionId>.<base64(HMAC-SHA256("s:<sessionId>", secret))>"
//
// We replicate that check in the Edge Runtime to guard /admin and /account routes.
// A valid signature means the cookie was issued by our server.
// The dashboard/account page always makes a live API call as a second layer.

async function hasValidSession(request: NextRequest): Promise<boolean> {
  const secret = process.env.SESSION_SECRET;
  if (!secret) return false;

  const raw = request.cookies.get('gozy_admin_sid')?.value;
  if (!raw || !raw.startsWith('s:')) return false;

  const lastDot = raw.lastIndexOf('.');
  if (lastDot === -1) return false;

  const payload   = raw.slice(0, lastDot);
  const signature = raw.slice(lastDot + 1);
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
    const expected = btoa(String.fromCharCode(...new Uint8Array(rawHmac))).replace(/=+$/, '');
    return expected === signature;
  } catch {
    return false;
  }
}

// ── Middleware entry point ─────────────────────────────────────────────────────

export default async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // ── Admin route guard ────────────────────────────────────────────────────────
  if (pathname.startsWith('/admin')) {
    if (pathname !== '/admin/login') {
      const valid = await hasValidSession(request);
      if (!valid) {
        const loginUrl = new URL('/admin/login', request.url);
        loginUrl.searchParams.set('reason', 'unauthorized');
        return NextResponse.redirect(loginUrl, { status: 307 });
      }
    }
    return NextResponse.next();
  }

  // ── Auth pages — always public, skip intl ────────────────────────────────────
  if (pathname.startsWith('/auth')) {
    return NextResponse.next();
  }

  // ── Account route guard ──────────────────────────────────────────────────────
  if (pathname.startsWith('/account')) {
    const valid = await hasValidSession(request);
    if (!valid) {
      const loginUrl = new URL('/auth/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl, { status: 307 });
    }
    return NextResponse.next();
  }

  // ── Intl middleware for all public routes ────────────────────────────────────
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

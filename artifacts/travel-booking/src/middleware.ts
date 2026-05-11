import createMiddleware from 'next-intl/middleware';
import { NextResponse, type NextRequest } from 'next/server';
import { routing } from './i18n/routing';

const intlMiddleware = createMiddleware(routing);

export default function middleware(request: NextRequest) {
  // Skip intl middleware for admin routes
  if (request.nextUrl.pathname.startsWith('/admin')) {
    return NextResponse.next();
  }

  const response = intlMiddleware(request);

  if (!response) return response;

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
        const newResponse = NextResponse.redirect(new URL(relativePath, request.url), { status });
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

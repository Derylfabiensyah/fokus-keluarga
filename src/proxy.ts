import { jwtVerify } from 'jose';
import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE_NAME } from '@/lib/auth';

function getProxyJwtSecret(): Uint8Array | null {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      return null;
    }
    return new TextEncoder().encode('dev-only-fokus-keluarga-secret-32chars');
  }
  return new TextEncoder().encode(secret);
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isAuthRoute = pathname === '/login' || pathname === '/register';
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;

  if (!token) {
    return isAuthRoute
      ? NextResponse.next()
      : NextResponse.redirect(new URL('/login', request.url));
  }

  const secret = getProxyJwtSecret();
  if (!secret) {
    return isAuthRoute
      ? NextResponse.next()
      : NextResponse.redirect(new URL('/login?reason=expired', request.url));
  }

  try {
    const { payload } = await jwtVerify(token, secret, {
      algorithms: ['HS256'],
    });
    if (
      typeof payload.userId !== 'string' ||
      (payload.role !== 'STUDENT' && payload.role !== 'PARENT')
    ) {
      return isAuthRoute
        ? NextResponse.next()
        : NextResponse.redirect(new URL('/login?reason=expired', request.url));
    }

    if (isAuthRoute) {
      return NextResponse.redirect(
        new URL(payload.role === 'STUDENT' ? '/student' : '/parent', request.url)
      );
    }

    if (pathname.startsWith('/student') && payload.role !== 'STUDENT') {
      return NextResponse.redirect(new URL('/parent', request.url));
    }
    if (pathname.startsWith('/parent') && payload.role !== 'PARENT') {
      return NextResponse.redirect(new URL('/student', request.url));
    }

    return NextResponse.next();
  } catch {
    return isAuthRoute
      ? NextResponse.next()
      : NextResponse.redirect(new URL('/login?reason=expired', request.url));
  }
}

export const config = {
  matcher: ['/login', '/register', '/student/:path*', '/parent/:path*'],
};

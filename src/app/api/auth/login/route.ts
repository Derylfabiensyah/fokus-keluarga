import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { verifyPassword, setSessionCookie, handleRouteError } from '@/lib/auth';
import {
  checkRateLimit,
  getClientIp,
  recordRateLimitFailure,
  resetRateLimit,
} from '@/lib/rate-limit';

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .max(254, 'Email terlalu panjang')
    .email('Format email tidak valid')
    .toLowerCase(),
  password: z
    .string()
    .min(1, 'Password wajib diisi')
    .max(72, 'Password maksimal 72 karakter'),
});

const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_IP_FAILURES = 20;
const MAX_ACCOUNT_FAILURES = 8;
const DUMMY_PASSWORD_HASH =
  '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy';
const NO_STORE_HEADERS = { 'Cache-Control': 'no-store' };

function maskEmail(email: string): string {
  const [local = '', domain = ''] = email.split('@');
  if (!local || !domain) return '***';
  return `${local[0]}***@${domain}`;
}

function rateLimitedResponse(retryAfterSeconds: number) {
  return NextResponse.json(
    {
      error:
        'Terlalu banyak percobaan masuk. Coba lagi beberapa menit lagi.',
    },
    {
      status: 429,
      headers: {
        ...NO_STORE_HEADERS,
        'Retry-After': String(retryAfterSeconds),
      },
    }
  );
}

export async function POST(request: Request) {
  const ip = getClientIp(request);

  try {
    const ipLimit = checkRateLimit(
      `login:ip:${ip}`,
      MAX_IP_FAILURES,
      LOGIN_WINDOW_MS
    );
    if (!ipLimit.allowed) {
      console.warn(
        JSON.stringify({
          event: 'auth.login',
          outcome: 'rate_limited',
          ip,
          ts: new Date().toISOString(),
        })
      );
      return rateLimitedResponse(ipLimit.retryAfterSeconds);
    }

    const body = await request.json();
    const data = loginSchema.parse(body);

    const acctKey = `login:acct:${ip}:${data.email}`;
    const acctLimit = checkRateLimit(
      acctKey,
      MAX_ACCOUNT_FAILURES,
      LOGIN_WINDOW_MS
    );
    if (!acctLimit.allowed) {
      console.warn(
        JSON.stringify({
          event: 'auth.login',
          outcome: 'rate_limited',
          ip,
          email: maskEmail(data.email),
          ts: new Date().toISOString(),
        })
      );
      return rateLimitedResponse(acctLimit.retryAfterSeconds);
    }

    const user = await prisma.user.findUnique({
      where: { email: data.email },
      include: { family: { select: { joinCode: true, name: true } } },
    });

    const passwordValid = await verifyPassword(
      data.password,
      user?.passwordHash ?? DUMMY_PASSWORD_HASH
    );

    if (!user || !passwordValid) {
      recordRateLimitFailure(`login:ip:${ip}`, LOGIN_WINDOW_MS);
      recordRateLimitFailure(acctKey, LOGIN_WINDOW_MS);
      console.warn(
        JSON.stringify({
          event: 'auth.login',
          outcome: 'failure',
          ip,
          email: maskEmail(data.email),
          ts: new Date().toISOString(),
        })
      );
      return NextResponse.json(
        { error: 'Email atau password salah' },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }

    resetRateLimit(acctKey);

    await prisma.user.update({
      where: { id: user.id },
      data: { lastActiveAt: new Date() },
    });

    await setSessionCookie({
      userId: user.id,
      role: user.role,
      familyId: user.familyId,
      name: user.name,
    });

    console.info(
      JSON.stringify({
        event: 'auth.login',
        outcome: 'success',
        ip,
        userId: user.id,
        role: user.role,
        ts: new Date().toISOString(),
      })
    );

    return NextResponse.json(
      {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          familyId: user.familyId,
          joinCode: user.family?.joinCode ?? null,
          familyName: user.family?.name ?? null,
        },
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    return handleRouteError(error);
  }
}

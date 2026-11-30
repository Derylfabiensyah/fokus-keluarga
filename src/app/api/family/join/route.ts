import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuth, setSessionCookie, handleRouteError } from '@/lib/auth';
import { FamilyError, joinFamilyByCode } from '@/lib/family';
import {
  checkRateLimit,
  getClientIp,
  recordRateLimitFailure,
  resetRateLimit,
} from '@/lib/rate-limit';

const joinSchema = z.object({
  joinCode: z.string().trim().min(4, 'Kode keluarga wajib diisi').max(12),
});

const WINDOW_MS = 15 * 60 * 1000;
const MAX_JOINCODE_FAILURES = 8;
const NO_STORE_HEADERS = { 'Cache-Control': 'no-store' };

export async function POST(request: Request) {
  const ip = getClientIp(request);

  try {
    const session = await requireAuth('PARENT');

    const ipLimit = checkRateLimit(
      `joincode:ip:${ip}`,
      MAX_JOINCODE_FAILURES,
      WINDOW_MS
    );
    const userLimit = checkRateLimit(
      `joincode:user:${session.userId}`,
      MAX_JOINCODE_FAILURES,
      WINDOW_MS
    );

    if (!ipLimit.allowed || !userLimit.allowed) {
      const retryAfter = Math.max(
        ipLimit.retryAfterSeconds,
        userLimit.retryAfterSeconds
      );
      console.warn(
        JSON.stringify({
          event: 'family.join',
          outcome: 'rate_limited',
          ip,
          userId: session.userId,
          ts: new Date().toISOString(),
        })
      );
      return NextResponse.json(
        {
          error:
            'Terlalu banyak percobaan kode keluarga. Coba lagi beberapa menit lagi.',
        },
        {
          status: 429,
          headers: {
            ...NO_STORE_HEADERS,
            'Retry-After': String(retryAfter),
          },
        }
      );
    }

    const body = await request.json();
    const { joinCode } = joinSchema.parse(body);

    let result;
    try {
      result = await joinFamilyByCode(session.userId, session.role, joinCode);
    } catch (error) {
      if (error instanceof FamilyError && error.status === 404) {
        recordRateLimitFailure(`joincode:ip:${ip}`, WINDOW_MS);
        recordRateLimitFailure(`joincode:user:${session.userId}`, WINDOW_MS);
        console.warn(
          JSON.stringify({
            event: 'family.join',
            outcome: 'invalid_join_code',
            ip,
            userId: session.userId,
            ts: new Date().toISOString(),
          })
        );
      }
      throw error;
    }

    resetRateLimit(`joincode:user:${session.userId}`);

    await setSessionCookie({
      userId: session.userId,
      role: session.role,
      familyId: result.familyId,
      name: session.name,
    });

    console.info(
      JSON.stringify({
        event: 'family.join',
        outcome: 'success',
        ip,
        userId: session.userId,
        familyId: result.familyId,
        ts: new Date().toISOString(),
      })
    );

    return NextResponse.json(result, { headers: NO_STORE_HEADERS });
  } catch (error) {
    return handleRouteError(error);
  }
}

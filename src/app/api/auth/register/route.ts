import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { hashPassword, setSessionCookie, handleRouteError } from '@/lib/auth';
import { createUniqueJoinCode, MAX_PARENTS_PER_FAMILY } from '@/lib/family';
import {
  checkRateLimit,
  getClientIp,
  recordRateLimitFailure,
} from '@/lib/rate-limit';

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Nama minimal 2 karakter').max(60),
  email: z
    .string()
    .trim()
    .max(254, 'Email terlalu panjang')
    .email('Format email tidak valid')
    .toLowerCase(),
  password: z
    .string()
    .min(8, 'Password minimal 8 karakter')
    .max(72, 'Password maksimal 72 karakter'),
  role: z.enum(['STUDENT', 'PARENT']),
  familyName: z.string().trim().max(80).optional(),
  joinCode: z.string().trim().max(12).optional(),
});

const WINDOW_MS = 15 * 60 * 1000;
const MAX_REGISTER_PER_IP = 8;
const MAX_JOINCODE_FAILURES = 8;
const NO_STORE_HEADERS = { 'Cache-Control': 'no-store' };

function maskEmail(email: string): string {
  const [local = '', domain = ''] = email.split('@');
  if (!local || !domain) return '***';
  return `${local[0]}***@${domain}`;
}

function rateLimitedResponse(message: string, retryAfterSeconds: number) {
  return NextResponse.json(
    { error: message },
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
    const regLimit = checkRateLimit(
      `register:ip:${ip}`,
      MAX_REGISTER_PER_IP,
      WINDOW_MS
    );
    if (!regLimit.allowed) {
      console.warn(
        JSON.stringify({
          event: 'auth.register',
          outcome: 'rate_limited',
          ip,
          ts: new Date().toISOString(),
        })
      );
      return rateLimitedResponse(
        'Terlalu banyak percobaan pendaftaran. Coba lagi beberapa menit lagi.',
        regLimit.retryAfterSeconds
      );
    }

    const body = await request.json();
    const data = registerSchema.parse(body);

    recordRateLimitFailure(`register:ip:${ip}`, WINDOW_MS);

    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });
    if (existingUser) {
      console.warn(
        JSON.stringify({
          event: 'auth.register',
          outcome: 'duplicate_email',
          ip,
          email: maskEmail(data.email),
          ts: new Date().toISOString(),
        })
      );
      return NextResponse.json(
        { error: 'Email sudah terdaftar' },
        { status: 409, headers: NO_STORE_HEADERS }
      );
    }

    if (data.role === 'STUDENT') {
      const passwordHash = await hashPassword(data.password);
      const joinCode = await createUniqueJoinCode();
      const familyName = data.familyName?.trim() || `Keluarga ${data.name}`;

      const result = await prisma.$transaction(async (tx) => {
        const family = await tx.family.create({
          data: { name: familyName, joinCode },
        });
        const user = await tx.user.create({
          data: {
            name: data.name,
            email: data.email,
            passwordHash,
            role: 'STUDENT',
            familyId: family.id,
            lastActiveAt: new Date(),
          },
        });
        return { user, family };
      });

      await setSessionCookie({
        userId: result.user.id,
        role: 'STUDENT',
        familyId: result.family.id,
        name: result.user.name,
      });

      console.info(
        JSON.stringify({
          event: 'auth.register',
          outcome: 'success',
          ip,
          userId: result.user.id,
          role: result.user.role,
          ts: new Date().toISOString(),
        })
      );

      return NextResponse.json(
        {
          user: {
            id: result.user.id,
            name: result.user.name,
            email: result.user.email,
            role: result.user.role,
            familyId: result.family.id,
          },
          joinCode: result.family.joinCode,
        },
        { status: 201, headers: NO_STORE_HEADERS }
      );
    }

    let familyId: string | null = null;
    let resolvedJoinCode: string | null = null;

    if (data.joinCode && data.joinCode.trim().length > 0) {
      const joinLimit = checkRateLimit(
        `joincode:ip:${ip}`,
        MAX_JOINCODE_FAILURES,
        WINDOW_MS
      );
      if (!joinLimit.allowed) {
        console.warn(
          JSON.stringify({
            event: 'auth.register',
            outcome: 'join_code_rate_limited',
            ip,
            email: maskEmail(data.email),
            ts: new Date().toISOString(),
          })
        );
        return rateLimitedResponse(
          'Terlalu banyak percobaan kode keluarga. Coba lagi beberapa menit lagi.',
          joinLimit.retryAfterSeconds
        );
      }

      const normalized = data.joinCode.trim().toUpperCase();
      const family = await prisma.family.findUnique({
        where: { joinCode: normalized },
      });
      if (!family) {
        recordRateLimitFailure(`joincode:ip:${ip}`, WINDOW_MS);
        console.warn(
          JSON.stringify({
            event: 'auth.register',
            outcome: 'invalid_join_code',
            ip,
            email: maskEmail(data.email),
            ts: new Date().toISOString(),
          })
        );
        return NextResponse.json(
          { error: 'Kode keluarga tidak ditemukan' },
          { status: 404, headers: NO_STORE_HEADERS }
        );
      }

      const parentCount = await prisma.user.count({
        where: { familyId: family.id, role: 'PARENT' },
      });
      if (parentCount >= MAX_PARENTS_PER_FAMILY) {
        console.warn(
          JSON.stringify({
            event: 'auth.register',
            outcome: 'family_parent_limit',
            ip,
            familyId: family.id,
            ts: new Date().toISOString(),
          })
        );
        return NextResponse.json(
          {
            error:
              'Jumlah akun orang tua di keluarga ini sudah mencapai batas maksimal',
          },
          { status: 409, headers: NO_STORE_HEADERS }
        );
      }

      familyId = family.id;
      resolvedJoinCode = family.joinCode;
    }

    const passwordHash = await hashPassword(data.password);
    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash,
        role: 'PARENT',
        familyId,
        lastActiveAt: new Date(),
      },
    });

    await setSessionCookie({
      userId: user.id,
      role: 'PARENT',
      familyId,
      name: user.name,
    });

    console.info(
      JSON.stringify({
        event: 'auth.register',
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
          familyId,
        },
        joinCode: resolvedJoinCode,
      },
      { status: 201, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    return handleRouteError(error);
  }
}

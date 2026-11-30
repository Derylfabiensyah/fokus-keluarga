import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth, AuthError, handleRouteError } from '@/lib/auth';
import { broadcastFamilySync } from '@/lib/realtime-broadcast';
import { checkRateLimit, recordRateLimitFailure } from '@/lib/rate-limit';

const APPRECIATION_WINDOW_MS = 5 * 60 * 1000;
const MAX_APPRECIATIONS_PER_WINDOW = 15;
const NO_STORE_HEADERS = { 'Cache-Control': 'no-store' };

const createAppreciationSchema = z.object({
  message: z.string().trim().min(1, 'Pesan apresiasi wajib diisi').max(160),
});

export async function GET() {
  try {
    const auth = await requireAuth();
    if (!auth.familyId) {
      throw new AuthError('Akun belum terhubung ke Ruang Keluarga', 400);
    }

    const appreciations = await prisma.appreciation.findMany({
      where: { familyId: auth.familyId },
      include: { parent: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    return NextResponse.json({ appreciations }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAuth('PARENT');
    if (!auth.familyId) {
      throw new AuthError('Silakan gabung ke Ruang Keluarga terlebih dahulu', 400);
    }

    const limitKey = `appreciation:user:${auth.userId}`;
    const limit = checkRateLimit(
      limitKey,
      MAX_APPRECIATIONS_PER_WINDOW,
      APPRECIATION_WINDOW_MS
    );
    if (!limit.allowed) {
      return NextResponse.json(
        {
          error:
            'Terlalu banyak pesan apresiasi dalam waktu singkat. Coba lagi sebentar lagi.',
        },
        {
          status: 429,
          headers: {
            ...NO_STORE_HEADERS,
            'Retry-After': String(limit.retryAfterSeconds),
          },
        }
      );
    }

    const body = await request.json();
    const { message } = createAppreciationSchema.parse(body);

    recordRateLimitFailure(limitKey, APPRECIATION_WINDOW_MS);

    const appreciation = await prisma.appreciation.create({
      data: {
        familyId: auth.familyId,
        parentId: auth.userId,
        message,
      },
      include: { parent: { select: { id: true, name: true } } },
    });

    void broadcastFamilySync(auth.familyId);
    return NextResponse.json({ appreciation }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}

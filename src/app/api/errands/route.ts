import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth, AuthError, handleRouteError } from '@/lib/auth';
import { broadcastFamilySync } from '@/lib/realtime-broadcast';

const MAX_QUEUED_ERRANDS = 25;
const NO_STORE_HEADERS = { 'Cache-Control': 'no-store' };

const createErrandSchema = z.object({
  title: z.string().trim().min(1, 'Judul suruhan wajib diisi').max(120),
  note: z.string().trim().max(240).optional(),
  priority: z.enum(['NORMAL', 'URGENT']).default('NORMAL'),
  penaltyPoints: z.number().int().min(5).max(50).optional().default(10),
});

export async function GET() {
  try {
    const auth = await requireAuth();
    if (!auth.familyId) {
      throw new AuthError('Akun belum terhubung ke Ruang Keluarga', 400);
    }

    const errands = await prisma.parentErrand.findMany({
      where: { familyId: auth.familyId },
      include: { createdBy: { select: { id: true, name: true } } },
      orderBy: [{ status: 'asc' }, { priority: 'desc' }, { createdAt: 'desc' }],
      take: 30,
    });

    return NextResponse.json({ errands }, { headers: NO_STORE_HEADERS });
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

    const body = await request.json();
    const data = createErrandSchema.parse(body);

    const queuedCount = await prisma.parentErrand.count({
      where: { familyId: auth.familyId, status: 'QUEUED' },
    });
    if (queuedCount >= MAX_QUEUED_ERRANDS) {
      return NextResponse.json(
        {
          error:
            'Antrean suruhan penuh (maksimal 25). Selesaikan atau hapus suruhan lama terlebih dahulu.',
        },
        { status: 409 }
      );
    }

    const errand = await prisma.parentErrand.create({
      data: {
        familyId: auth.familyId,
        createdById: auth.userId,
        title: data.title,
        note: data.note?.trim() || null,
        priority: data.priority,
        penaltyPoints: data.penaltyPoints,
        status: 'QUEUED',
      },
      include: { createdBy: { select: { id: true, name: true } } },
    });

    void broadcastFamilySync(auth.familyId);
    return NextResponse.json({ errand }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}

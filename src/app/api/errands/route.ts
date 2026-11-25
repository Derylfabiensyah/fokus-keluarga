import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth, AuthError, handleRouteError } from '@/lib/auth';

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

    return NextResponse.json({ errands });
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

    await prisma.user.update({
      where: { id: auth.userId },
      data: { lastActiveAt: new Date() },
    });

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

    return NextResponse.json({ errand }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}

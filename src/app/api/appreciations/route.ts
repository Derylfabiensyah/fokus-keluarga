import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth, AuthError, handleRouteError } from '@/lib/auth';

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

    return NextResponse.json({ appreciations });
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
    const { message } = createAppreciationSchema.parse(body);

    const appreciation = await prisma.appreciation.create({
      data: {
        familyId: auth.familyId,
        parentId: auth.userId,
        message,
      },
      include: { parent: { select: { id: true, name: true } } },
    });

    return NextResponse.json({ appreciation }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}

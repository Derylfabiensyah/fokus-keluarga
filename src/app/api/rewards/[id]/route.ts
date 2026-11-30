import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, AuthError, handleRouteError } from '@/lib/auth';
import { broadcastFamilySync } from '@/lib/realtime-broadcast';

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAuth('PARENT');
    if (!auth.familyId) {
      throw new AuthError('Akun belum terhubung ke Ruang Keluarga', 400);
    }

    const { id } = await context.params;
    const reward = await prisma.familyReward.findFirst({
      where: { id, familyId: auth.familyId, isActive: true },
    });

    if (!reward) {
      return NextResponse.json(
        { error: 'Hadiah tidak ditemukan' },
        { status: 404 }
      );
    }

    await prisma.familyReward.update({
      where: { id: reward.id },
      data: { isActive: false },
    });

    void broadcastFamilySync(auth.familyId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleRouteError(error);
  }
}

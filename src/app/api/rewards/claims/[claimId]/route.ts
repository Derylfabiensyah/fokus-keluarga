import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, AuthError, handleRouteError } from '@/lib/auth';

export async function PATCH(
  _request: Request,
  context: { params: Promise<{ claimId: string }> }
) {
  try {
    const auth = await requireAuth('PARENT');
    if (!auth.familyId) {
      throw new AuthError('Akun belum terhubung ke Ruang Keluarga', 400);
    }

    const { claimId } = await context.params;
    const existing = await prisma.rewardClaim.findFirst({
      where: { id: claimId, familyId: auth.familyId },
    });

    if (!existing) {
      return NextResponse.json(
        { error: 'Permintaan penukaran hadiah tidak ditemukan' },
        { status: 404 }
      );
    }

    if (existing.status === 'APPROVED') {
      return NextResponse.json(
        { error: 'Hadiah sudah disetujui sebelumnya' },
        { status: 400 }
      );
    }

    const claim = await prisma.rewardClaim.update({
      where: { id: existing.id },
      data: { status: 'APPROVED', approvedAt: new Date() },
    });

    return NextResponse.json({ claim });
  } catch (error) {
    return handleRouteError(error);
  }
}

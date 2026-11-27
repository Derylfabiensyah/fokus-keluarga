import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth, AuthError, handleRouteError } from '@/lib/auth';

const patchClaimSchema = z.object({
  action: z.enum(['APPROVE', 'START', 'COMPLETE']).default('APPROVE'),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ claimId: string }> }
) {
  try {
    const auth = await requireAuth();
    if (!auth.familyId) {
      throw new AuthError('Akun belum terhubung ke Ruang Keluarga', 400);
    }

    const rawText = await request.text();
    let parsedBody: unknown = {};
    if (rawText.trim()) {
      parsedBody = JSON.parse(rawText);
    }
    const { action } = patchClaimSchema.parse(parsedBody);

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

    const now = new Date();

    if (action === 'APPROVE') {
      if (auth.role !== 'PARENT') {
        throw new AuthError('Akses ditolak untuk peran ini', 403);
      }
      if (existing.status !== 'PENDING') {
        return NextResponse.json(
          { error: 'Hadiah sudah diproses sebelumnya' },
          { status: 400 }
        );
      }

      const claim = await prisma.rewardClaim.update({
        where: { id: existing.id },
        data: { status: 'APPROVED', approvedAt: now },
      });

      return NextResponse.json({ claim });
    }

    if (auth.role !== 'STUDENT' || existing.studentId !== auth.userId) {
      throw new AuthError('Hanya pelajar pemilik klaim yang dapat menjalankan aksi ini', 403);
    }

    if (action === 'START') {
      if (existing.status !== 'APPROVED') {
        return NextResponse.json(
          { error: 'Voucher hadiah harus berstatus disetujui sebelum dimulai' },
          { status: 400 }
        );
      }
      if (!existing.durationMinutes || existing.durationMinutes <= 0) {
        return NextResponse.json(
          { error: 'Hadiah ini tidak memiliki batas durasi waktu' },
          { status: 400 }
        );
      }

      await Promise.all([
        prisma.rewardClaim.updateMany({
          where: {
            familyId: auth.familyId,
            status: 'ACTIVE',
            endsAt: { lte: now },
          },
          data: { status: 'COMPLETED' },
        }),
        prisma.focusSession.updateMany({
          where: {
            familyId: auth.familyId,
            studentId: auth.userId,
            status: 'ACTIVE',
            endsAt: { lte: now },
          },
          data: { status: 'COMPLETED', remainingSeconds: 0 },
        }),
      ]);

      const [otherActiveReward, activeFocusSession] = await Promise.all([
        prisma.rewardClaim.findFirst({
          where: {
            familyId: auth.familyId,
            studentId: auth.userId,
            status: 'ACTIVE',
            endsAt: { gt: now },
            id: { not: existing.id },
          },
        }),
        prisma.focusSession.findFirst({
          where: {
            familyId: auth.familyId,
            studentId: auth.userId,
            status: { in: ['ACTIVE', 'PAUSED'] },
          },
        }),
      ]);

      if (otherActiveReward) {
        return NextResponse.json(
          { error: 'Masih ada waktu hadiah lain yang sedang berjalan. Selesaikan terlebih dahulu.' },
          { status: 409 }
        );
      }

      if (activeFocusSession) {
        return NextResponse.json(
          { error: 'Selesaikan sesi fokus terlebih dahulu sebelum memulai waktu hadiah.' },
          { status: 409 }
        );
      }

      const endsAt = new Date(now.getTime() + existing.durationMinutes * 60_000);
      const [claim] = await Promise.all([
        prisma.rewardClaim.update({
          where: { id: existing.id },
          data: {
            status: 'ACTIVE',
            startedAt: now,
            endsAt,
          },
        }),
        prisma.user.update({
          where: { id: auth.userId },
          data: { lastActiveAt: now },
        }),
      ]);

      return NextResponse.json({ claim });
    }

    // action === 'COMPLETE'
    const canComplete =
      existing.status === 'ACTIVE' ||
      (existing.status === 'APPROVED' && !existing.durationMinutes);

    if (!canComplete) {
      return NextResponse.json(
        { error: 'Status hadiah tidak dapat diselesaikan' },
        { status: 400 }
      );
    }

    const [claim] = await Promise.all([
      prisma.rewardClaim.update({
        where: { id: existing.id },
        data: { status: 'COMPLETED' },
      }),
      prisma.user.update({
        where: { id: auth.userId },
        data: { lastActiveAt: now },
      }),
    ]);

    return NextResponse.json({ claim });
  } catch (error) {
    return handleRouteError(error);
  }
}

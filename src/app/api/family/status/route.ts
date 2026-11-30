import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, handleRouteError } from '@/lib/auth';
import { deriveStudentStatus } from '@/lib/domain/focus';

const DAY_NAMES = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export async function GET() {
  try {
    const auth = await requireAuth();
    const now = new Date();

    if (!auth.familyId) {
      await prisma.user.update({
        where: { id: auth.userId },
        data: { lastActiveAt: now },
      });
      return NextResponse.json(
        {
          viewerRole: auth.role,
          viewerName: auth.name,
          needsFamilyJoin: true,
          familyId: null,
          studentName: null,
          joinCode: null,
          derivedStatus: 'OFFLINE',
          activeSession: null,
          activeRewardClaim: null,
          approvedRewardClaims: [],
          queuedErrands: [],
          urgentErrands: [],
          doneErrands: [],
          missedErrands: [],
          points: 0,
          streak: 0,
          todayFocusMinutes: 0,
          weeklyFocus: [],
          recentAppreciations: [],
        },
        { headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);
    const sevenDaysStart = new Date(startOfDay);
    sevenDaysStart.setDate(sevenDaysStart.getDate() - 6);

    const staleSessionCutoff = new Date(now.getTime() - 2 * 60_000);

    await Promise.all([
      prisma.user.update({
        where: { id: auth.userId },
        data: { lastActiveAt: now },
      }),
      prisma.focusSession.updateMany({
        where: {
          familyId: auth.familyId,
          status: 'ACTIVE',
          endsAt: { lte: staleSessionCutoff },
        },
        data: {
          status: 'COMPLETED',
          remainingSeconds: 0,
        },
      }),
      prisma.rewardClaim.updateMany({
        where: {
          familyId: auth.familyId,
          status: 'ACTIVE',
          endsAt: { lte: now },
        },
        data: {
          status: 'COMPLETED',
        },
      }),
    ]);

    const [
      family,
      student,
      activeSession,
      activeRewardClaim,
      approvedRewardClaims,
      allErrands,
      completedSessionsWeek,
      recentAppreciations,
    ] = await Promise.all([
      prisma.family.findUnique({
        where: { id: auth.familyId },
        select: { id: true, name: true, joinCode: true },
      }),
      prisma.user.findFirst({
        where: { familyId: auth.familyId, role: 'STUDENT' },
        select: {
          id: true,
          name: true,
          points: true,
          streak: true,
          lastActiveAt: true,
        },
      }),
      prisma.focusSession.findFirst({
        where: {
          familyId: auth.familyId,
          status: { in: ['ACTIVE', 'PAUSED'] },
        },
        include: { task: { select: { id: true, title: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.rewardClaim.findFirst({
        where: {
          familyId: auth.familyId,
          status: 'ACTIVE',
          endsAt: { gt: now },
        },
        orderBy: { startedAt: 'desc' },
      }),
      prisma.rewardClaim.findMany({
        where: {
          familyId: auth.familyId,
          status: 'APPROVED',
        },
        orderBy: { approvedAt: 'desc' },
        take: 10,
      }),
      prisma.parentErrand.findMany({
        where: { familyId: auth.familyId },
        include: { createdBy: { select: { id: true, name: true } } },
        orderBy: [{ status: 'asc' }, { priority: 'desc' }, { createdAt: 'desc' }],
        take: 25,
      }),
      prisma.focusSession.findMany({
        where: {
          familyId: auth.familyId,
          status: 'COMPLETED',
          startedAt: { gte: sevenDaysStart },
        },
        select: { durationMinutes: true, startedAt: true },
      }),
      prisma.appreciation.findMany({
        where: { familyId: auth.familyId },
        include: { parent: { select: { id: true, name: true } } },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
    ]);

    if (!family) {
      return NextResponse.json({ error: 'Ruang keluarga tidak ditemukan' }, { status: 404 });
    }

    const derivedStatus = deriveStudentStatus(
      activeSession
        ? { status: activeSession.status, endsAt: activeSession.endsAt }
        : null,
      student?.lastActiveAt ?? null,
      now,
      activeRewardClaim
        ? { status: activeRewardClaim.status, endsAt: activeRewardClaim.endsAt }
        : null
    );

    const queuedErrands = allErrands.filter((e) => e.status === 'QUEUED');
    const urgentErrands = queuedErrands.filter((e) => e.priority === 'URGENT');
    const doneErrands = allErrands.filter((e) => e.status === 'DONE').slice(0, 6);
    const missedErrands = allErrands.filter((e) => e.status === 'MISSED').slice(0, 6);

    const todayKey = toLocalDateKey(startOfDay);
    const minutesByDay = new Map<string, number>();
    let todayFocusMinutes = 0;

    for (const item of completedSessionsWeek) {
      const started = item.startedAt ? new Date(item.startedAt) : startOfDay;
      const key = toLocalDateKey(started);
      minutesByDay.set(key, (minutesByDay.get(key) ?? 0) + item.durationMinutes);
      if (key === todayKey || started >= startOfDay) {
        todayFocusMinutes += item.durationMinutes;
      }
    }

    const weeklyFocus = Array.from({ length: 7 }, (_, idx) => {
      const dayDate = new Date(sevenDaysStart);
      dayDate.setDate(sevenDaysStart.getDate() + idx);
      const dateKey = toLocalDateKey(dayDate);
      return {
        dateKey,
        dayLabel: DAY_NAMES[dayDate.getDay()],
        minutes: minutesByDay.get(dateKey) ?? 0,
        isToday: dateKey === todayKey,
      };
    });

    return NextResponse.json(
      {
        viewerRole: auth.role,
        viewerName: auth.name,
        needsFamilyJoin: false,
        familyId: family.id,
        familyName: family.name,
        joinCode: family.joinCode,
        studentName: student?.name ?? 'Pelajar',
        derivedStatus,
        activeSession,
        activeRewardClaim,
        approvedRewardClaims,
        queuedErrands,
        urgentErrands,
        doneErrands,
        missedErrands,
        points: student?.points ?? 0,
        streak: student?.streak ?? 0,
        todayFocusMinutes,
        weeklyFocus,
        recentAppreciations,
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    return handleRouteError(error);
  }
}

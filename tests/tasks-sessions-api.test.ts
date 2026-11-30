import { describe, it, expect, vi, beforeEach } from 'vitest';

const { mockRequireAuth, mockPrisma } = vi.hoisted(() => ({
  mockRequireAuth: vi.fn(),
  mockPrisma: {
    user: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    studyTask: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    focusSession: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      updateMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    rewardClaim: {
      findFirst: vi.fn(),
      updateMany: vi.fn(),
      update: vi.fn(),
    },
    $transaction: vi.fn(),
  },
}));

vi.mock('@/lib/auth', async () => {
  const actual = await vi.importActual<typeof import('@/lib/auth')>('@/lib/auth');
  return {
    ...actual,
    requireAuth: mockRequireAuth,
  };
});

vi.mock('@/lib/prisma', () => ({
  prisma: mockPrisma,
}));

import { POST as createSession } from '@/app/api/sessions/route';
import { PATCH as patchSession } from '@/app/api/sessions/[id]/route';
import { PATCH as patchTask } from '@/app/api/tasks/[id]/route';

describe('tasks & focus sessions API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRequireAuth.mockResolvedValue({
      userId: 'stu-1',
      role: 'STUDENT',
      familyId: 'fam-1',
      name: 'Raka',
    });
    mockPrisma.user.update.mockResolvedValue({});
    mockPrisma.rewardClaim.updateMany.mockResolvedValue({ count: 0 });
    mockPrisma.rewardClaim.findFirst.mockResolvedValue(null);
  });

  it('returns 409 Conflict when starting a second active/paused FocusSession', async () => {
    mockPrisma.focusSession.updateMany.mockResolvedValue({ count: 0 });
    mockPrisma.focusSession.findFirst.mockResolvedValue({
      id: 'ses-1',
      status: 'ACTIVE',
      endsAt: new Date(Date.now() + 600_000),
    });

    const req = new Request('http://localhost/api/sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ durationMinutes: 25 }),
    });

    const res = await createSession(req);
    expect(res.status).toBe(409);
  });

  it('creates a new StudyTask when starting a FocusSession with custom focusTitle', async () => {
    mockPrisma.focusSession.updateMany.mockResolvedValue({ count: 0 });
    mockPrisma.focusSession.findFirst.mockResolvedValue(null);
    mockPrisma.studyTask.findFirst.mockResolvedValue(null);
    mockPrisma.studyTask.create.mockResolvedValue({
      id: 'task-new',
      title: 'Baca Bab 4 Sejarah',
      isDone: false,
    });
    mockPrisma.focusSession.create.mockResolvedValue({
      id: 'ses-new',
      status: 'ACTIVE',
      durationMinutes: 25,
      remainingSeconds: 1500,
      task: { id: 'task-new', title: 'Baca Bab 4 Sejarah' },
    });

    const req = new Request('http://localhost/api/sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        durationMinutes: 25,
        focusTitle: 'Baca Bab 4 Sejarah',
      }),
    });

    const res = await createSession(req);
    const json = await res.json();

    expect(res.status).toBe(201);
    expect(mockPrisma.studyTask.create).toHaveBeenCalledWith({
      data: {
        familyId: 'fam-1',
        studentId: 'stu-1',
        title: 'Baca Bab 4 Sejarah',
      },
    });
    expect(mockPrisma.focusSession.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ taskId: 'task-new' }),
      })
    );
    expect(json.createdTask).toEqual({
      id: 'task-new',
      title: 'Baca Bab 4 Sejarah',
      isDone: false,
      steps: [],
    });
  });

  it('returns 404 when patching a FocusSession belonging to another family (IDOR)', async () => {
    mockPrisma.focusSession.findFirst.mockResolvedValue(null);

    const req = new Request('http://localhost/api/sessions/ses-other', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'COMPLETE' }),
    });

    const res = await patchSession(req, {
      params: Promise.resolve({ id: 'ses-other' }),
    });
    expect(res.status).toBe(404);
  });

  it('completes a FocusSession and awards points & streak inside a transaction', async () => {
    mockPrisma.focusSession.findFirst.mockResolvedValue({
      id: 'ses-1',
      familyId: 'fam-1',
      studentId: 'stu-1',
      status: 'ACTIVE',
      durationMinutes: 25,
      endsAt: new Date(Date.now() + 300_000),
      remainingSeconds: 300,
    });
    mockPrisma.user.findUnique.mockResolvedValue({
      id: 'stu-1',
      points: 40,
      streak: 2,
      lastCompletedDate: new Date(Date.now() - 86_400_000),
    });

    const updatedSession = {
      id: 'ses-1',
      status: 'COMPLETED',
      remainingSeconds: 0,
      durationMinutes: 20,
    };
    const updatedUser = { id: 'stu-1', points: 55, streak: 3 };

    mockPrisma.$transaction.mockImplementation(async (cb) => {
      return cb({
        focusSession: {
          updateMany: vi.fn().mockResolvedValue({ count: 1 }),
        },
        user: {
          update: vi.fn().mockResolvedValue(updatedUser),
        },
      });
    });

    const req = new Request('http://localhost/api/sessions/ses-1', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'COMPLETE' }),
    });

    const res = await patchSession(req, {
      params: Promise.resolve({ id: 'ses-1' }),
    });
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.session.status).toBe('COMPLETED');
    expect(json.actualMinutes).toBe(20);
    expect(json.rewardAwarded).toBe(true);
    expect(json.points).toBe(55);
    expect(json.streak).toBe(3);
  });

  it('prevents double-award when concurrent COMPLETE loses atomic updateMany race', async () => {
    mockPrisma.focusSession.findFirst.mockResolvedValue({
      id: 'ses-race',
      familyId: 'fam-1',
      studentId: 'stu-1',
      status: 'ACTIVE',
      durationMinutes: 25,
      endsAt: new Date(Date.now() + 300_000),
      remainingSeconds: 300,
    });
    mockPrisma.user.findUnique.mockResolvedValue({
      id: 'stu-1',
      points: 40,
      streak: 2,
      lastCompletedDate: new Date(Date.now() - 86_400_000),
    });

    const txUserUpdate = vi.fn();
    mockPrisma.$transaction.mockImplementation(async (cb) => {
      return cb({
        focusSession: {
          updateMany: vi.fn().mockResolvedValue({ count: 0 }),
        },
        user: {
          update: txUserUpdate,
        },
      });
    });

    const req = new Request('http://localhost/api/sessions/ses-race', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'COMPLETE' }),
    });

    const res = await patchSession(req, {
      params: Promise.resolve({ id: 'ses-race' }),
    });
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(txUserUpdate).not.toHaveBeenCalled();
    expect(json.alreadyCompleted).toBe(true);
    expect(json.rewardAwarded).toBe(false);
    expect(json.points).toBe(40);
  });

  it('records actual minutes without awarding points when completed too early', async () => {
    mockPrisma.focusSession.findFirst.mockResolvedValue({
      id: 'ses-early',
      familyId: 'fam-1',
      studentId: 'stu-1',
      status: 'ACTIVE',
      durationMinutes: 60,
      endsAt: new Date(Date.now() + 55 * 60_000),
      remainingSeconds: 55 * 60,
    });
    mockPrisma.user.findUnique.mockResolvedValue({
      id: 'stu-1',
      points: 40,
      streak: 2,
      lastCompletedDate: new Date(Date.now() - 86_400_000),
    });
    mockPrisma.focusSession.update.mockResolvedValue({
      id: 'ses-early',
      status: 'COMPLETED',
      remainingSeconds: 0,
      durationMinutes: 5,
    });

    const req = new Request('http://localhost/api/sessions/ses-early', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'COMPLETE' }),
    });

    const res = await patchSession(req, {
      params: Promise.resolve({ id: 'ses-early' }),
    });
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(mockPrisma.focusSession.update).toHaveBeenCalledWith({
      where: { id: 'ses-early' },
      data: { status: 'COMPLETED', remainingSeconds: 0, durationMinutes: 5 },
    });
    expect(mockPrisma.$transaction).not.toHaveBeenCalled();
    expect(json.actualMinutes).toBe(5);
    expect(json.rewardAwarded).toBe(false);
    expect(json.points).toBe(40);
    expect(json.streak).toBe(2);
  });

  it('returns 404 when patching a StudyTask belonging to another family (IDOR)', async () => {
    mockPrisma.studyTask.findFirst.mockResolvedValue(null);

    const req = new Request('http://localhost/api/tasks/task-other', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isDone: true }),
    });

    const res = await patchTask(req, {
      params: Promise.resolve({ id: 'task-other' }),
    });
    expect(res.status).toBe(404);
  });

  it('guards starting focus during an active reward unless endActiveReward is confirmed', async () => {
    mockPrisma.focusSession.updateMany.mockResolvedValue({ count: 0 });
    mockPrisma.focusSession.findFirst.mockResolvedValue(null);
    mockPrisma.rewardClaim.findFirst.mockResolvedValue({
      id: 'clm-active',
      status: 'ACTIVE',
      endsAt: new Date(Date.now() + 600_000),
    });

    const conflictRes = await createSession(
      new Request('http://localhost/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ durationMinutes: 25 }),
      })
    );
    expect(conflictRes.status).toBe(409);

    mockPrisma.rewardClaim.update.mockResolvedValue({
      id: 'clm-active',
      status: 'COMPLETED',
    });
    mockPrisma.focusSession.create.mockResolvedValue({
      id: 'ses-after-reward',
      status: 'ACTIVE',
      durationMinutes: 25,
      remainingSeconds: 1500,
      task: null,
    });

    const confirmedRes = await createSession(
      new Request('http://localhost/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ durationMinutes: 25, endActiveReward: true }),
      })
    );
    expect(confirmedRes.status).toBe(201);
    expect(mockPrisma.rewardClaim.update).toHaveBeenCalledWith({
      where: { id: 'clm-active' },
      data: { status: 'COMPLETED' },
    });
  });

  it('handles duplicate COMPLETE at 00:00 idempotently without 400 error or double points', async () => {
    mockPrisma.focusSession.findFirst.mockResolvedValue({
      id: 'ses-done',
      familyId: 'fam-1',
      studentId: 'stu-1',
      status: 'COMPLETED',
      durationMinutes: 25,
      endsAt: new Date(Date.now() - 1000),
      remainingSeconds: 0,
    });
    mockPrisma.user.findUnique.mockResolvedValue({
      id: 'stu-1',
      points: 60,
      streak: 3,
    });

    const req = new Request('http://localhost/api/sessions/ses-done', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'COMPLETE' }),
    });

    const res = await patchSession(req, {
      params: Promise.resolve({ id: 'ses-done' }),
    });
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.alreadyCompleted).toBe(true);
    expect(json.rewardAwarded).toBe(false);
    expect(json.points).toBe(60);
    expect(mockPrisma.$transaction).not.toHaveBeenCalled();
  });
});

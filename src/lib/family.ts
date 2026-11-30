import crypto from 'node:crypto';
import { prisma } from '@/lib/prisma';
import type { UserRole } from '@/lib/auth';

const JOIN_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const MAX_PARENTS_PER_FAMILY = 4;

export class FamilyError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = 'FamilyError';
    this.status = status;
  }
}

export function generateJoinCode(): string {
  let code = '';
  for (let i = 0; i < 6; i += 1) {
    code += JOIN_CODE_ALPHABET[crypto.randomInt(0, JOIN_CODE_ALPHABET.length)];
  }
  return code;
}

export async function createUniqueJoinCode(): Promise<string> {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const candidate = generateJoinCode();
    const existing = await prisma.family.findUnique({ where: { joinCode: candidate } });
    if (!existing) return candidate;
  }
  throw new FamilyError('Gagal membuat kode keluarga unik, silakan coba lagi', 500);
}

export async function joinFamilyByCode(
  userId: string,
  role: UserRole,
  joinCode: string
): Promise<{ familyId: string; familyName: string; joinCode: string }> {
  if (role !== 'PARENT') {
    throw new FamilyError(
      'Hanya orang tua yang dapat bergabung menggunakan kode keluarga',
      403
    );
  }

  const normalized = joinCode.trim().toUpperCase();
  const family = await prisma.family.findUnique({
    where: { joinCode: normalized },
  });

  if (!family) {
    throw new FamilyError('Kode keluarga tidak ditemukan', 404);
  }

  const parentCount = await prisma.user.count({
    where: { familyId: family.id, role: 'PARENT', NOT: { id: userId } },
  });
  if (parentCount >= MAX_PARENTS_PER_FAMILY) {
    throw new FamilyError(
      'Jumlah akun orang tua di keluarga ini sudah mencapai batas maksimal',
      409
    );
  }

  await prisma.user.update({
    where: { id: userId },
    data: { familyId: family.id, lastActiveAt: new Date() },
  });

  return {
    familyId: family.id,
    familyName: family.name,
    joinCode: family.joinCode,
  };
}

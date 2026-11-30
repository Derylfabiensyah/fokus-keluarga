import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { ZodError } from 'zod';

export type UserRole = 'STUDENT' | 'PARENT';

export type SessionPayload = {
  userId: string;
  role: UserRole;
  familyId: string | null;
  name: string;
};

export const SESSION_COOKIE_NAME = 'fk_session';
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

export class AuthError extends Error {
  status: number;

  constructor(message: string, status = 401) {
    super(message);
    this.name = 'AuthError';
    this.status = status;
  }
}

function getJwtSecret(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('SESSION_SECRET wajib diatur pada lingkungan produksi');
    }
    return new TextEncoder().encode('dev-only-fokus-keluarga-secret-32chars');
  }
  return new TextEncoder().encode(secret);
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export async function createSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({
    userId: payload.userId,
    role: payload.role,
    familyId: payload.familyId,
    name: payload.name,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(getJwtSecret());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret(), {
      algorithms: ['HS256'],
    });
    if (
      typeof payload.userId !== 'string' ||
      (payload.role !== 'STUDENT' && payload.role !== 'PARENT') ||
      typeof payload.name !== 'string'
    ) {
      return null;
    }
    return {
      userId: payload.userId,
      role: payload.role,
      familyId: typeof payload.familyId === 'string' ? payload.familyId : null,
      name: payload.name,
    };
  } catch {
    return null;
  }
}

export async function setSessionCookie(payload: SessionPayload): Promise<void> {
  const token = await createSessionToken(payload);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function requireAuth(role?: UserRole): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) {
    throw new AuthError('Silakan login terlebih dahulu', 401);
  }
  if (role && session.role !== role) {
    throw new AuthError('Akses ditolak untuk peran ini', 403);
  }
  return session;
}

export function handleRouteError(error: unknown): NextResponse {
  if (error instanceof AuthError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  if (
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    typeof (error as { status: unknown }).status === 'number' &&
    error instanceof Error
  ) {
    return NextResponse.json(
      { error: error.message },
      { status: (error as { status: number }).status }
    );
  }
  if (error instanceof ZodError) {
    return NextResponse.json(
      { error: error.issues[0]?.message ?? 'Input tidak valid' },
      { status: 400 }
    );
  }
  if (error instanceof SyntaxError) {
    return NextResponse.json(
      { error: 'Format JSON tidak valid' },
      { status: 400 }
    );
  }
  if (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: unknown }).code === 'P2002'
  ) {
    return NextResponse.json(
      { error: 'Data sudah terdaftar' },
      { status: 409 }
    );
  }
  console.error(
    JSON.stringify({
      event: 'api.unhandled_error',
      name: error instanceof Error ? error.name : 'UnknownError',
      code:
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        typeof (error as { code?: unknown }).code === 'string'
          ? (error as { code: string }).code
          : null,
      message: error instanceof Error ? error.message : String(error),
      ts: new Date().toISOString(),
    })
  );
  return NextResponse.json({ error: 'Terjadi kesalahan pada server' }, { status: 500 });
}

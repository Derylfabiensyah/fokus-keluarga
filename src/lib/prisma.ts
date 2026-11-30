import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const sanitizedDatabaseUrl = process.env.DATABASE_URL
  ?.trim()
  .replace(/^["']|["']$/g, '');

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(sanitizedDatabaseUrl ? { datasourceUrl: sanitizedDatabaseUrl } : {}),
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

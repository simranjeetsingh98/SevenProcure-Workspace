import { PrismaClient } from '@prisma/client';

// Next.js dev-mode hot reload re-evaluates modules on every edit; without this
// global cache each reload would open a fresh PrismaClient (and connection pool),
// eventually exhausting Postgres's max_connections.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

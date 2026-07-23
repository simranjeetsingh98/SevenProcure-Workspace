import type { ProjectStatus } from '@prisma/client';

/**
 * Prisma's generated enum uses `PendingReview` (no space) as the TS-facing member
 * name for the `@map("Pending Review")` value — these convert between that and the
 * "Pending Review" string the frontend types (`src/types/index.ts`) and UI use everywhere.
 */
export function toPrismaStatus(status: string): ProjectStatus {
  return (status === 'Pending Review' ? 'PendingReview' : status) as ProjectStatus;
}

export function fromPrismaStatus(status: ProjectStatus): string {
  return status === 'PendingReview' ? 'Pending Review' : status;
}

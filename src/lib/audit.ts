import { prisma } from "@/lib/db";
import type { AuditEntry } from "@/lib/account";

/**
 * Append-only record of account changes. Never receives password values, hashes
 * or tokens - only who acted, on which account field, and when.
 *
 * A failure here must not undo the user's successful change, so it is logged
 * instead of thrown.
 */
export async function recordAudit(entry: AuditEntry): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: entry.actorId,
        actorEmail: entry.actorEmail,
        action: entry.action,
        detail: entry.detail ?? null,
      },
    });
  } catch (error) {
    console.error(
      `[audit] Could not record ${entry.action}`,
      error instanceof Error ? error.message : "unknown error",
    );
  }
}

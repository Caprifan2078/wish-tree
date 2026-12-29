import { statement } from '../database.ts';
import type { UserRow } from '../users.ts';

export function auditEntry(
  actor: string,
  action: string,
  target: string | null,
  details: string | null,
) {
  return statement(
    'INSERT INTO audit_log (actor, action, target, details) VALUES (?, ?, ?, ?)',
    actor, action, target, details,
  );
}

export function actorName(user: UserRow): string {
  return `${user.display_name} (@${user.username})`;
}

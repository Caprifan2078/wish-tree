import type { ApiEnv } from '../config.ts';
import { first, statement, writeTransaction } from '../database.ts';
import { cleanText, json, readJson } from '../http.ts';
import { hasAdminAccess, type UserRow } from '../users.ts';
import { actorName, auditEntry } from './audit.ts';

export async function handleAdminBan(
  env: ApiEnv,
  actor: UserRow,
  userId: number,
  request: Request,
): Promise<Response> {
  const body = await readJson(request);
  if (!body || typeof body.ban !== 'boolean') {
    return json({ error: 'Укажи ban: true/false' }, 400);
  }
  const ban = body.ban;
  const reason = typeof body.reason === 'string' ? cleanText(body.reason, 200) : '';
  return writeTransaction(env.getDatabase(), async (tx) => {
    const target = await first<UserRow>(tx, 'SELECT * FROM users WHERE id = ?', [userId]);
    if (!target) return json({ error: 'Пользователь не найден' }, 404);
    if (target.discord_id === actor.discord_id) {
      return json({ error: 'Нельзя забанить самого себя' }, 400);
    }
    if (ban && hasAdminAccess(target, env)) {
      return json({ error: 'Нельзя забанить администратора' }, 403);
    }
    await tx.execute(statement(
      'UPDATE users SET banned_at = ?, ban_reason = ? WHERE id = ?',
      ban ? new Date().toISOString() : null, ban ? reason || null : null, userId,
    ));
    if (ban) await tx.execute(statement('DELETE FROM sessions WHERE user_id = ?', userId));
    await tx.execute(auditEntry(
      actorName(actor),
      ban ? 'user.ban' : 'user.unban',
      `${target.display_name} (@${target.username})`,
      reason || null,
    ));
    return json({ ok: true, banned: ban });
  });
}

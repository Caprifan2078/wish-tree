import type { ApiEnv } from '../config.ts';
import { statement } from '../database.ts';
import { cleanText, json, readJson } from '../http.ts';
import { loadSettings } from '../settings.ts';
import type { UserRow } from '../users.ts';
import { actorName, auditEntry } from './audit.ts';

export async function handleAdminSettings(
  request: Request,
  env: ApiEnv,
  actor: UserRow,
): Promise<Response> {
  const body = await readJson(request);
  if (!body) return json({ error: 'Некорректный запрос' }, 400);
  const updates: Array<[string, string]> = [];
  if (typeof body.announcement === 'string') {
    updates.push(['announcement', cleanText(body.announcement, 300)]);
  }
  if (typeof body.submissionsOpen === 'boolean') {
    updates.push(['submissions_open', body.submissionsOpen ? '1' : '0']);
  }
  if (updates.length === 0) return json({ error: 'Нет изменений' }, 400);
  await env.getDatabase().batch([
    ...updates.map(([key, value]) => statement(
      `INSERT INTO settings (key, value) VALUES (?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
      key, value,
    )),
    auditEntry(
      actorName(actor),
      'settings.update',
      null,
      updates.map(([k, v]) => `${k}=${k === 'announcement' ? `"${v.slice(0, 60)}"` : v}`).join(', '),
    ),
  ], 'write');
  return json({ settings: await loadSettings(env) });
}

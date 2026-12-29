import { NICKNAME_MAX, PALETTE_HEX, WISH_MAX } from '../../shared/types.ts';
import { validateWishInput } from '../../shared/wish.ts';
import type { ApiEnv } from '../config.ts';
import { first, statement } from '../database.ts';
import { json, readJson } from '../http.ts';
import { loadSettings } from '../settings.ts';
import { hasAdminAccess, type UserRow } from '../users.ts';
import { publicWish, type WishRow } from './public-wish.ts';

export function publicWishSelect(): string {
  return `SELECT w.id, w.user_id, w.text, w.color, w.shape, w.badge, w.nickname, w.slot, w.spot_t, w.spot_angle, w.hidden,
                 w.created_at, w.updated_at,
                 u.display_name, u.username, u.avatar, u.discord_id, u.banned_at
          FROM wishes w JOIN users u ON u.id = w.user_id`;
}

export async function getOwnWishRow(env: ApiEnv, userId: number): Promise<WishRow | null> {
  return first<WishRow>(env.getDatabase(), `${publicWishSelect()} WHERE w.user_id = ?`, [userId]);
}

export async function handleSaveWish(request: Request, env: ApiEnv, auth: { user: UserRow }): Promise<Response> {
  const body = await readJson(request);
  if (!body) return json({ error: 'Некорректный запрос' }, 400);
  const user = auth.user;
  // Чат 24.12: обычные пользователи не меняют ник — он тянется из Discord; редактировать может только админ.
  const forcedNickname = hasAdminAccess(user, env)
    ? undefined
    : Array.from((user.display_name || user.username || '').trim()).slice(0, NICKNAME_MAX).join('');
  const validation = validateWishInput({
    nickname: forcedNickname ?? body.nickname,
    text: body.text,
    color: body.color,
    shape: body.shape,
    badge: body.badge,
    spot: body.spot,
  });
  if (!validation.ok) return json({ error: validation.error }, 400);
  const { text, color, shape, badge, spot } = validation.value;
  const nickname = forcedNickname ?? validation.value.nickname;
  if (user.banned_at) {
    return json({ error: 'Твой аккаунт заблокирован администратором' }, 403);
  }
  const settings = await loadSettings(env);
  if (!settings.submissionsOpen && !hasAdminAccess(user, env)) {
    return json({ error: 'Приём пожеланий сейчас закрыт' }, 403);
  }

  await env.getDatabase().execute(statement(
    `INSERT INTO wishes (user_id, nickname, text, color, shape, badge, slot, spot_t, spot_angle)
     VALUES (?, ?, ?, ?, ?, ?, (SELECT COALESCE(MAX(slot), -1) + 1 FROM wishes), ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET nickname = excluded.nickname, text = excluded.text,
       color = excluded.color, shape = excluded.shape, badge = excluded.badge,
       spot_t = excluded.spot_t, spot_angle = excluded.spot_angle, updated_at = datetime('now')`,
    user.id, nickname, text, color, shape, badge, spot?.t ?? null, spot?.angle ?? null,
  ));
  const row = await getOwnWishRow(env, user.id);
  if (!row) return json({ error: 'Не удалось сохранить пожелание' }, 500);
  return json({
    wish: { ...publicWish(row), hidden: row.hidden === 1 },
    paletteSize: PALETTE_HEX.length,
    max: WISH_MAX,
  });
}

export async function handleDeleteOwnWish(env: ApiEnv, auth: { user: UserRow }): Promise<Response> {
  await env.getDatabase().execute(statement('DELETE FROM wishes WHERE user_id = ?', auth.user.id));
  return json({ ok: true });
}

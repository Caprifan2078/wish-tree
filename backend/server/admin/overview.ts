import type { AdminOverview, AdminUser, AdminWish, AuditEntry, BadgeId, Shape } from '../../shared/types.ts';
import type { ApiEnv } from '../config.ts';
import { all } from '../database.ts';
import { json } from '../http.ts';
import { loadSettings } from '../settings.ts';
import { avatarUrl, hasAdminAccess, type UserRow } from '../users.ts';
import type { WishRow } from '../wishes/public-wish.ts';
import { publicWishSelect } from '../wishes/square.ts';

export async function handleAdminOverview(env: ApiEnv, actor: UserRow): Promise<Response> {
  const db = env.getDatabase();
  const [wishRows, userRows, settings, auditRows] = await Promise.all([
    all<WishRow & { created_at: string }>(db, `${publicWishSelect()} ORDER BY w.slot ASC`),
    all<UserRow & { has_wish: number }>(
      db,
      `SELECT u.*, CASE WHEN w.id IS NULL THEN 0 ELSE 1 END AS has_wish
       FROM users u LEFT JOIN wishes w ON w.user_id = u.id
       ORDER BY u.created_at DESC`,
    ),
    loadSettings(env),
    all<{
      id: number;
      actor: string;
      action: string;
      target: string | null;
      details: string | null;
      created_at: string;
    }>(db, 'SELECT id, actor, action, target, details, created_at FROM audit_log ORDER BY id DESC LIMIT 150'),
  ]);

  const wishes: AdminWish[] = wishRows.map((row) => ({
    id: row.id,
    userId: row.user_id,
    text: row.text,
    color: row.color,
    shape: row.shape as Shape,
    badge: (row.badge ?? 'none') as BadgeId,
    slot: row.slot,
    spot:
      row.spot_t !== null && row.spot_angle !== null
        ? { t: row.spot_t, angle: row.spot_angle }
        : null,
    hidden: row.hidden === 1,
    nickname: row.nickname?.trim() || row.display_name,
    username: row.username,
    discordId: row.discord_id,
    avatarUrl: avatarUrl(row.discord_id, row.avatar),
    banned: row.banned_at !== null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));

  const users: AdminUser[] = userRows.map((row) => ({
    id: row.id,
    discordId: row.discord_id,
    nickname: row.display_name,
    username: row.username,
    avatarUrl: avatarUrl(row.discord_id, row.avatar),
    isAdmin: hasAdminAccess(row, env),
    banned: row.banned_at !== null,
    banReason: row.ban_reason,
    createdAt: row.created_at,
    lastVisitAt: row.last_login_at,
    hasWish: row.has_wish === 1,
  }));

  const audit: AuditEntry[] = auditRows.map((row) => ({
    id: row.id,
    actor: row.actor,
    action: row.action,
    target: row.target,
    details: row.details,
    createdAt: row.created_at,
  }));

  const overview: AdminOverview = {
    currentUserId: actor.id,
    wishes,
    users,
    settings,
    audit,
    stats: {
      wishes: wishes.length,
      visible: wishes.filter((w) => !w.hidden && !w.banned).length,
      hidden: wishes.filter((w) => w.hidden).length,
      users: users.length,
      banned: users.filter((u) => u.banned).length,
    },
  };
  return json(overview);
}

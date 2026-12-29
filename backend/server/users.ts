import type { SessionUser } from '../shared/types.ts';
import type { ApiEnv } from './config.ts';
import { statement } from './database.ts';

export interface UserRow {
  id: number;
  discord_id: string;
  username: string;
  display_name: string;
  avatar: string | null;
  is_admin: number;
  banned_at: string | null;
  ban_reason: string | null;
  created_at: string;
  last_login_at: string | null;
}

export function avatarUrl(discordId: string, avatar: string | null): string | null {
  if (!avatar) return null;
  const ext = avatar.startsWith('a_') ? 'gif' : 'png';
  return `https://cdn.discordapp.com/avatars/${discordId}/${avatar}.${ext}?size=128`;
}

export function hasAdminAccess(user: UserRow, env: ApiEnv): boolean {
  return user.is_admin === 1 && (user.discord_id !== 'dev-admin' || env.devAuth);
}

export function sessionUser(row: UserRow, env: ApiEnv): SessionUser {
  return {
    id: row.id,
    discordId: row.discord_id,
    nickname: row.display_name,
    username: row.username,
    avatarUrl: avatarUrl(row.discord_id, row.avatar),
    isAdmin: hasAdminAccess(row, env),
    banned: row.banned_at !== null,
    banReason: row.ban_reason,
  };
}

export async function handleVisit(env: ApiEnv, auth: { user: UserRow } | null): Promise<Response> {
  if (auth) {
    const visitedAt = new Date().toISOString();
    // Reuse the existing column to preserve timestamps without a schema migration.
    await env.getDatabase().execute(statement(
      `UPDATE users SET last_login_at = ? WHERE id = ? AND banned_at IS NULL
       AND (last_login_at IS NULL OR last_login_at < ?)`,
      visitedAt, auth.user.id, visitedAt,
    ));
  }
  return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
}

import type { ApiEnv } from '../config.ts';
import { first, statement } from '../database.ts';
import { json } from '../http.ts';
import type { UserRow } from '../users.ts';
import { cookieString, getCookie } from './cookies.ts';

const SESSION_COOKIE = 'wt_session';
const SESSION_TTL_DAYS = 7;

function base64Url(bytes: Uint8Array): string {
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function randomToken(bytes = 32): string {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return base64Url(arr);
}

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function getSessionUser(
  request: Request,
  env: ApiEnv,
): Promise<{ user: UserRow; tokenHash: string } | null> {
  const token = getCookie(request, SESSION_COOKIE);
  if (!token) return null;
  const tokenHash = await sha256Hex(token);
  const row = await first<UserRow>(
    env.getDatabase(),
    `SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > ?`,
    [tokenHash, new Date().toISOString()],
  );
  if (!row) return null;
  return { user: row, tokenHash };
}

export async function createSession(
  request: Request,
  env: ApiEnv,
  profile: {
    discordId: string;
    username: string;
    displayName: string;
    avatar: string | null;
    isAdmin: boolean;
  },
): Promise<string> {
  const token = randomToken(32);
  const tokenHash = await sha256Hex(token);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_DAYS * 86400_000).toISOString();
  await env.getDatabase().batch([
    statement(
      `INSERT INTO users (discord_id, username, display_name, avatar, is_admin)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(discord_id) DO UPDATE SET
         username = excluded.username,
         display_name = excluded.display_name,
         avatar = excluded.avatar,
         is_admin = excluded.is_admin`,
      profile.discordId, profile.username, profile.displayName, profile.avatar, profile.isAdmin ? 1 : 0,
    ),
    statement('DELETE FROM sessions WHERE expires_at <= ?', now.toISOString()),
    statement(
      `INSERT INTO sessions (token_hash, user_id, expires_at)
       SELECT ?, id, ? FROM users WHERE discord_id = ?`,
      tokenHash, expiresAt, profile.discordId,
    ),
  ], 'write');
  return cookieString(request, SESSION_COOKIE, token, {
    maxAge: SESSION_TTL_DAYS * 86400,
  });
}

export async function handleLogout(request: Request, env: ApiEnv): Promise<Response> {
  const token = getCookie(request, SESSION_COOKIE);
  if (token) {
    const tokenHash = await sha256Hex(token);
    await env.getDatabase().execute(statement('DELETE FROM sessions WHERE token_hash = ?', tokenHash));
  }
  return json(
    { ok: true },
    200,
    { 'Set-Cookie': cookieString(request, SESSION_COOKIE, '', { maxAge: 0 }) },
  );
}

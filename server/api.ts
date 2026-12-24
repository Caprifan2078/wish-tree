import {
  PALETTE_HEX,
  RANK_IDS,
  rankInfo,
  WISH_MAX,
  type AdminOverview,
  type AdminUser,
  type AdminWish,
  type AuditEntry,
  type BadgeId,
  type PublicSettings,
  type PublicWish,
  type RankId,
  type SessionUser,
  type Shape,
} from '../shared/types.ts';
import { validateWishInput } from '../shared/wish.ts';
import type { Client } from '@libsql/client/web';
import { isLoopbackHost, type authConfig } from './config.ts';
import { all, first, statement, writeTransaction } from './database.ts';

interface Env extends ReturnType<typeof authConfig> {
  getDatabase: () => Client;
}

const SESSION_COOKIE = 'wt_session';
const GUEST_COOKIE = 'wt_guest';
const STATE_COOKIE = 'wt_oauth_state';
const NEXT_COOKIE = 'wt_oauth_next';
const SESSION_TTL_DAYS = 7;
const DISCORD_API = 'https://discord.com/api/v10';

interface UserRow {
  id: number;
  discord_id: string;
  username: string;
  display_name: string;
  avatar: string | null;
  rank: string;
  is_admin: number;
  banned_at: string | null;
  ban_reason: string | null;
  created_at: string;
  last_login_at: string | null;
}

interface WishRow {
  id: number;
  user_id: number;
  text: string;
  color: string;
  shape: string;
  badge: string;
  nickname: string | null;
  rank: string;
  slot: number;
  spot_t: number | null;
  spot_angle: number | null;
  hidden: number;
  updated_at: string;
  display_name: string;
  username: string;
  avatar: string | null;
  discord_id: string;
  banned_at: string | null;
}

function json(data: unknown, status = 200, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...extraHeaders,
    },
  });
}

function redirect(location: string, cookies: string[] = []): Response {
  const headers = new Headers({ Location: location, 'Cache-Control': 'no-store' });
  for (const cookie of cookies) headers.append('Set-Cookie', cookie);
  return new Response(null, { status: 302, headers });
}

function base64Url(bytes: Uint8Array): string {
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function randomToken(bytes = 32): string {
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

function getCookie(request: Request, name: string): string | null {
  const header = request.headers.get('Cookie');
  if (!header) return null;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    if (part.slice(0, idx).trim() === name) {
      try {
        return decodeURIComponent(part.slice(idx + 1).trim());
      } catch {
        return null;
      }
    }
  }
  return null;
}

function cookieString(
  request: Request,
  name: string,
  value: string,
  options: { maxAge: number; path?: string },
): string {
  const secure = new URL(request.url).protocol === 'https:';
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    `Path=${options.path ?? '/'}`,
    `Max-Age=${options.maxAge}`,
    'HttpOnly',
    'SameSite=Lax',
  ];
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

function avatarUrl(discordId: string, avatar: string | null): string | null {
  if (!avatar) return null;
  const ext = avatar.startsWith('a_') ? 'gif' : 'png';
  return `https://cdn.discordapp.com/avatars/${discordId}/${avatar}.${ext}?size=128`;
}

function asRank(value: unknown): RankId {
  return typeof value === 'string' && RANK_IDS.includes(value) ? (value as RankId) : 'recruit';
}

function sessionUser(row: UserRow): SessionUser {
  return {
    id: row.id,
    discordId: row.discord_id,
    nickname: row.display_name,
    username: row.username,
    avatarUrl: avatarUrl(row.discord_id, row.avatar),
    rank: asRank(row.rank),
    isAdmin: row.is_admin === 1,
    banned: row.banned_at !== null,
    banReason: row.ban_reason,
  };
}

function publicWish(row: WishRow): PublicWish {
  return {
    id: row.id,
    text: row.text,
    color: row.color,
    shape: row.shape as Shape,
    badge: (row.badge ?? 'none') as BadgeId,
    rank: asRank(row.rank),
    slot: row.slot,
    spot:
      row.spot_t !== null && row.spot_angle !== null
        ? { t: row.spot_t, angle: row.spot_angle }
        : null,
    nickname: row.nickname?.trim() || row.display_name,
    avatarUrl: avatarUrl(row.discord_id, row.avatar),
    updatedAt: row.updated_at,
  };
}

async function getSessionUser(
  request: Request,
  env: Env,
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

async function getGuestUser(request: Request, env: Env): Promise<UserRow | null> {
  const token = getCookie(request, GUEST_COOKIE);
  if (!token) return null;
  const hash = await sha256Hex(token);
  return first<UserRow>(env.getDatabase(), 'SELECT * FROM users WHERE discord_id = ?', [
    `guest:${hash.slice(0, 24)}`,
  ]);
}

async function createGuestUser(request: Request, env: Env): Promise<{ user: UserRow; cookie: string }> {
  const token = randomToken(24);
  const hash = await sha256Hex(token);
  const discordId = `guest:${hash.slice(0, 24)}`;
  const username = `guest_${hash.slice(0, 8)}`;
  const user = await first<UserRow>(
    env.getDatabase(),
    `INSERT INTO users (discord_id, username, display_name, avatar, rank, is_admin, last_login_at)
     VALUES (?, ?, 'Гость', NULL, 'guard', 0, ?)
     RETURNING *`,
    [discordId, username, new Date().toISOString()],
  );
  if (!user) throw new Error('guest user insert failed');
  return { user, cookie: cookieString(request, GUEST_COOKIE, token, { maxAge: 60 * 60 * 24 * 180 }) };
}

function withSetCookie(response: Response, setCookie: string): Response {
  const headers = new Headers(response.headers);
  headers.append('Set-Cookie', setCookie);
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

async function createSession(
  request: Request,
  env: Env,
  userId: number,
): Promise<string> {
  const token = randomToken(32);
  const tokenHash = await sha256Hex(token);
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 86400_000).toISOString();
  await env.getDatabase().batch([
    statement('DELETE FROM sessions WHERE expires_at <= ?', new Date().toISOString()),
    statement('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)', tokenHash, userId, expiresAt),
  ], 'write');
  return cookieString(request, SESSION_COOKIE, token, {
    maxAge: SESSION_TTL_DAYS * 86400,
  });
}

async function loadSettings(env: Env): Promise<PublicSettings> {
  const rows = await all<{ key: string; value: string }>(env.getDatabase(), 'SELECT key, value FROM settings');
  const map: Record<string, string> = {};
  for (const row of rows) map[row.key] = row.value;
  return {
    announcement: (map.announcement ?? '').slice(0, 300),
    submissionsOpen: map.submissions_open !== '0',
  };
}

function auditEntry(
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

function actorName(user: UserRow): string {
  return `${user.display_name} (@${user.username})`;
}

async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const declaredLength = Number(request.headers.get('Content-Length') ?? '0');
    if (Number.isFinite(declaredLength) && declaredLength > 20_000) return null;
    const data: unknown = await request.json();
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      return data as Record<string, unknown>;
    }
    return null;
  } catch {
    return null;
  }
}

/** Only same-origin relative paths are allowed as post-login redirect targets. */
function safeNextPath(raw: string | null | undefined): string | null {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//')) return null;
  if (raw.includes('\\') || /[\u0000-\u001F\u007F]/.test(raw)) return null;
  try {
    const url = new URL(raw, 'https://same-origin.invalid');
    if (url.origin !== 'https://same-origin.invalid' || url.pathname.startsWith('//')) return null;
    return url.pathname + url.search + url.hash;
  } catch {
    return null;
  }
}

function addSecurityHeaders(request: Request, headers: Headers): void {
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-Frame-Options', 'DENY');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  headers.set(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://cdn.discordapp.com; font-src 'self'; connect-src 'self'; media-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'",
  );
  if (new URL(request.url).protocol === 'https:') {
    headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
}

function checkOrigin(request: Request, env: Env): boolean {
  const origin = request.headers.get('Origin');
  if (!origin) return true;
  const url = new URL(request.url);
  if (origin === url.origin) return true;
  const originUrl = URL.parse(origin);
  return env.devAuth && isLoopbackHost(url.hostname) && originUrl !== null && isLoopbackHost(originUrl.hostname);
}

function cleanText(value: string, max: number): string {
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max);
}

function publicWishSelect(): string {
  return `SELECT w.id, w.user_id, w.text, w.color, w.shape, w.badge, w.nickname, w.slot, w.spot_t, w.spot_angle, w.hidden,
                 w.created_at, w.updated_at,
                 u.display_name, u.username, u.avatar, u.discord_id, u.rank, u.banned_at
          FROM wishes w JOIN users u ON u.id = w.user_id`;
}

async function getOwnWishRow(env: Env, userId: number): Promise<WishRow | null> {
  return first<WishRow>(env.getDatabase(), `${publicWishSelect()} WHERE w.user_id = ?`, [userId]);
}

function roomWishSelect(): string {
  return `SELECT w.id, w.user_id, w.text, w.color, w.shape, w.badge, w.nickname, w.id AS slot, w.spot_t, w.spot_angle, w.hidden,
                 w.updated_at,
                 u.display_name, u.username, u.avatar, u.discord_id, u.rank, u.banned_at
          FROM room_wishes w JOIN users u ON u.id = w.user_id`;
}

async function getOwnRoomWishRow(env: Env, userId: number): Promise<WishRow | null> {
  return first<WishRow>(env.getDatabase(), `${roomWishSelect()} WHERE w.user_id = ?`, [userId]);
}

async function handleBootstrap(request: Request, env: Env, auth: { user: UserRow } | null): Promise<Response> {
  const db = env.getDatabase();
  const rows = await all<WishRow>(
    db,
    `${publicWishSelect()} WHERE w.hidden = 0 AND u.banned_at IS NULL ORDER BY w.slot ASC`,
  );
  const wishes = rows.map(publicWish);
  const roomRows = await all<WishRow>(
    db,
    `${roomWishSelect()} WHERE w.hidden = 0 AND u.banned_at IS NULL ORDER BY w.id ASC`,
  );
  const roomWishes = roomRows.map(publicWish);
  const settings = await loadSettings(env);
  const myRow = auth ? await getOwnWishRow(env, auth.user.id) : null;
  const myWish = myRow ? { ...publicWish(myRow), hidden: myRow.hidden === 1 } : null;
  const myRoomRow = auth ? await getOwnRoomWishRow(env, auth.user.id) : null;
  const myRoomWish = myRoomRow ? { ...publicWish(myRoomRow), hidden: myRoomRow.hidden === 1 } : null;
  const body: {
    user: SessionUser | null;
    devMode: boolean;
    loginEnabled: boolean;
    wishes: PublicWish[];
    roomWishes: PublicWish[];
    myWish: (PublicWish & { hidden?: boolean }) | null;
    myRoomWish: (PublicWish & { hidden?: boolean }) | null;
    settings: PublicSettings;
    stats: { wishes: number; people: number };
  } = {
    user: auth ? sessionUser(auth.user) : null,
    devMode: env.devAuth && isLoopbackHost(new URL(request.url).hostname),
    loginEnabled:
      env.discordOAuthEnabled &&
      Boolean(env.appOrigin && env.discordClientId && env.discordClientSecret && env.discordGuildId),
    wishes,
    roomWishes,
    myWish,
    myRoomWish,
    settings,
    stats: { wishes: wishes.length, people: new Set(wishes.map((w) => w.slot)).size },
  };
  return json(body);
}

function handleLogin(request: Request, env: Env, url: URL): Response {
  const { appOrigin, discordClientId: clientId } = env;
  if (!appOrigin || !clientId) {
    return redirect('/?auth=unconfigured');
  }
  const safeNext = safeNextPath(url.searchParams.get('next'));
  if (appOrigin !== url.origin) {
    const login = new URL('/api/auth/login', appOrigin);
    if (safeNext) login.searchParams.set('next', safeNext);
    return redirect(login.href);
  }
  const state = randomToken(24);
  const redirectUri = `${appOrigin}/api/auth/callback`;
  const params = new URLSearchParams({
    client_id: clientId,
    response_type: 'code',
    redirect_uri: redirectUri,
    scope: 'identify guilds.members.read',
    state,
  });
  const cookies = [cookieString(request, STATE_COOKIE, state, { maxAge: 600 })];
  if (safeNext) {
    cookies.push(cookieString(request, NEXT_COOKIE, safeNext, { maxAge: 600 }));
  }
  return redirect(`https://discord.com/oauth2/authorize?${params.toString()}`, cookies);
}

async function upsertUser(
  env: Env,
  profile: {
    discordId: string;
    username: string;
    displayName: string;
    avatar: string | null;
    rank: RankId;
    isAdmin: boolean;
  },
): Promise<UserRow> {
  const now = new Date().toISOString();
  const row = await first<UserRow>(
    env.getDatabase(),
    `INSERT INTO users (discord_id, username, display_name, avatar, rank, is_admin, last_login_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(discord_id) DO UPDATE SET
       username = excluded.username,
       display_name = excluded.display_name,
       avatar = excluded.avatar,
       rank = excluded.rank,
       is_admin = excluded.is_admin,
       last_login_at = excluded.last_login_at
     RETURNING *`,
    [
      profile.discordId,
      profile.username,
      profile.displayName,
      profile.avatar,
      profile.rank,
      profile.isAdmin ? 1 : 0,
      now,
    ],
  );
  if (!row) throw new Error('Failed to upsert user');
  return row;
}

function parseRoleIds(value = ''): string[] {
  return value.split(',').map((id) => id.trim()).filter(Boolean);
}

async function handleCallback(request: Request, env: Env, url: URL): Promise<Response> {
  const clearOAuth = [
    cookieString(request, STATE_COOKIE, '', { maxAge: 0 }),
    cookieString(request, NEXT_COOKIE, '', { maxAge: 0 }),
  ];
  const nextParam = getCookie(request, NEXT_COOKIE);
  const safeNext = safeNextPath(nextParam) ?? '/?auth=ok';
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const cookieState = getCookie(request, STATE_COOKIE);
  if (!code || !state || !cookieState || state !== cookieState) {
    return redirect('/?auth=error', clearOAuth);
  }
  const { appOrigin, discordClientId: clientId, discordClientSecret: clientSecret, discordGuildId: guildId } = env;
  if (!appOrigin || appOrigin !== url.origin || !clientId || !clientSecret || !guildId) {
    return redirect('/?auth=error', clearOAuth);
  }

  try {
    const redirectUri = `${appOrigin}/api/auth/callback`;
    const tokenRes = await fetch(`${DISCORD_API}/oauth2/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: 'authorization_code',
        code,
        redirect_uri: redirectUri,
      }),
    });
    if (!tokenRes.ok) return redirect('/?auth=error', clearOAuth);
    const tokenData = (await tokenRes.json()) as { access_token?: string };
    const accessToken = tokenData.access_token;
    if (!accessToken) return redirect('/?auth=error', clearOAuth);

    const authHeaders = { Authorization: `Bearer ${accessToken}` };
    const [userRes, memberRes] = await Promise.all([
      fetch(`${DISCORD_API}/users/@me`, { headers: authHeaders }),
      fetch(`${DISCORD_API}/users/@me/guilds/${guildId}/member`, { headers: authHeaders }),
    ]);
    if (!userRes.ok || !memberRes.ok) return redirect('/?auth=denied', clearOAuth);

    const profile = (await userRes.json()) as {
      id: string;
      username: string;
      global_name?: string | null;
      avatar?: string | null;
    };
    const member = (await memberRes.json()) as { roles?: string[]; nick?: string | null };
    const roles = Array.isArray(member.roles) ? member.roles : [];
    const roleIds = parseRoleIds(env.discordRoleIds);
    if (roleIds.length > 0 && !roles.some((roleId) => roleIds.includes(roleId))) {
      return redirect('/?auth=denied', clearOAuth);
    }

    const adminRoleIds = parseRoleIds(env.adminRoleIds);
    const isAdmin = roles.some((roleId) => adminRoleIds.includes(roleId));

    const row = await upsertUser(env, {
      discordId: profile.id,
      username: profile.username,
      // Prefer the member's server nickname inside our Discord guild over the global profile name.
      displayName: member.nick?.trim() || profile.global_name || profile.username,
      avatar: profile.avatar ?? null,
      rank: 'guard',
      isAdmin,
    });
    const sessionCookie = await createSession(request, env, row.id);
    return redirect(safeNext, [...clearOAuth, sessionCookie]);
  } catch (err) {
    console.error('OAuth callback failed', err);
    return redirect('/?auth=error', clearOAuth);
  }
}

async function handleDevLogin(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const asParam = (url.searchParams.get('as') || 'user').trim().toLowerCase();
  let profile: {
    discordId: string;
    username: string;
    displayName: string;
    avatar: null;
    rank: RankId;
    isAdmin: boolean;
  };
  if (asParam === 'admin') {
    profile = {
      discordId: 'dev-admin',
      username: 'admin',
      displayName: 'Админ',
      avatar: null,
      rank: 'tsar',
      isAdmin: true,
    };
  } else if (RANK_IDS.includes(asParam)) {
    profile = {
      discordId: `dev-${asParam}`,
      username: `demo_${asParam}`,
      displayName: `Демо · ${rankInfo(asParam).label}`,
      avatar: null,
      rank: asParam as RankId,
      isAdmin: false,
    };
  } else {
    profile = {
      discordId: 'dev-user',
      username: 'guest',
      displayName: 'Гость',
      avatar: null,
      rank: 'guard',
      isAdmin: false,
    };
  }
  const row = await upsertUser(env, profile);
  const cookie = await createSession(request, env, row.id);
  const safeNext = safeNextPath(url.searchParams.get('next')) ?? '/';
  return redirect(safeNext, [cookie]);
}

async function handleSaveWish(request: Request, env: Env, auth: { user: UserRow }): Promise<Response> {
  const body = await readJson(request);
  if (!body) return json({ error: 'Некорректный запрос' }, 400);
  const validation = validateWishInput({
    nickname: body.nickname,
    text: body.text,
    color: body.color,
    shape: body.shape,
    badge: body.badge,
    spot: body.spot,
  });
  if (!validation.ok) return json({ error: validation.error }, 400);
  const { nickname, text, color, shape, badge, spot } = validation.value;
  const user = auth.user;
  if (user.banned_at) {
    return json({ error: 'Твой аккаунт заблокирован администратором' }, 403);
  }
  const settings = await loadSettings(env);
  if (!settings.submissionsOpen && user.is_admin !== 1) {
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

async function handleDeleteOwnWish(env: Env, auth: { user: UserRow }): Promise<Response> {
  await env.getDatabase().execute(statement('DELETE FROM wishes WHERE user_id = ?', auth.user.id));
  return json({ ok: true });
}

async function handleSaveRoomWish(request: Request, env: Env, auth: { user: UserRow }): Promise<Response> {
  const body = await readJson(request);
  if (!body) return json({ error: 'Некорректный запрос' }, 400);
  const validation = validateWishInput({
    nickname: body.nickname,
    text: body.text,
    color: body.color,
    shape: body.shape,
    badge: body.badge,
    spot: body.spot,
  });
  if (!validation.ok) return json({ error: validation.error }, 400);
  const { text, color, shape, badge, spot } = validation.value;
  const nickname = validation.value.nickname ?? '';
  const user = auth.user;
  if (user.banned_at) {
    return json({ error: 'Твой аккаунт заблокирован администратором' }, 403);
  }
  const settings = await loadSettings(env);
  if (!settings.submissionsOpen && user.is_admin !== 1) {
    return json({ error: 'Приём пожеланий сейчас закрыт' }, 403);
  }
  await env.getDatabase().execute(statement(
    `INSERT INTO room_wishes (user_id, nickname, text, color, shape, badge, spot_t, spot_angle)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET nickname = excluded.nickname, text = excluded.text,
       color = excluded.color, shape = excluded.shape, badge = excluded.badge,
       spot_t = excluded.spot_t, spot_angle = excluded.spot_angle, updated_at = datetime('now')`,
    user.id, nickname, text, color, shape, badge, spot?.t ?? null, spot?.angle ?? null,
  ));
  const row = await getOwnRoomWishRow(env, user.id);
  if (!row) return json({ error: 'Не удалось сохранить поздравление' }, 500);
  return json({ wish: { ...publicWish(row), hidden: row.hidden === 1 } });
}

async function handleDeleteOwnRoomWish(env: Env, auth: { user: UserRow }): Promise<Response> {
  await env.getDatabase().execute(statement('DELETE FROM room_wishes WHERE user_id = ?', auth.user.id));
  return json({ ok: true });
}

async function handleAdminOverview(env: Env): Promise<Response> {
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
    rank: asRank(row.rank),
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
    rank: asRank(row.rank),
    isAdmin: row.is_admin === 1,
    banned: row.banned_at !== null,
    banReason: row.ban_reason,
    createdAt: row.created_at,
    lastLoginAt: row.last_login_at,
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

async function handleAdminHide(
  env: Env,
  actor: UserRow,
  wishId: number,
  request: Request,
): Promise<Response> {
  const body = await readJson(request);
  if (!body || typeof body.hidden !== 'boolean') {
    return json({ error: 'Укажи hidden: true/false' }, 400);
  }
  const hidden = body.hidden;
  return writeTransaction(env.getDatabase(), async (tx) => {
    const wish = await first<WishRow>(tx, `${publicWishSelect()} WHERE w.id = ?`, [wishId]);
    if (!wish) return json({ error: 'Пожелание не найдено' }, 404);
    await tx.execute(statement('UPDATE wishes SET hidden = ? WHERE id = ?', hidden ? 1 : 0, wishId));
    await tx.execute(auditEntry(
      actorName(actor),
      hidden ? 'wish.hide' : 'wish.unhide',
      `wish#${wishId}`,
      `${wish.display_name}: ${wish.text.slice(0, 80)}`,
    ));
    return json({ ok: true, hidden });
  });
}

async function handleAdminDelete(
  env: Env,
  actor: UserRow,
  wishId: number,
): Promise<Response> {
  return writeTransaction(env.getDatabase(), async (tx) => {
    const wish = await first<WishRow>(tx, `${publicWishSelect()} WHERE w.id = ?`, [wishId]);
    if (!wish) return json({ error: 'Пожелание не найдено' }, 404);
    await tx.execute(statement('DELETE FROM wishes WHERE id = ?', wishId));
    await tx.execute(auditEntry(
      actorName(actor),
      'wish.delete',
      `wish#${wishId}`,
      `${wish.display_name}: ${wish.text.slice(0, 80)}`,
    ));
    return json({ ok: true });
  });
}

async function handleAdminBan(
  env: Env,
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

async function handleAdminSettings(
  request: Request,
  env: Env,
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

async function handleApi(request: Request, env: Env, url: URL): Promise<Response> {
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const method = request.method.toUpperCase();
  if (path === '/api/health' && method === 'GET') return json({ ok: true });
  if (path === '/api/auth/dev' && method === 'GET') {
    if (!env.devAuth || !isLoopbackHost(url.hostname)) return json({ error: 'Not found' }, 404);
    return handleDevLogin(request, env);
  }
  if (path === '/api/auth/login' && method === 'GET') {
    return env.discordOAuthEnabled ? handleLogin(request, env, url) : redirect('/?auth=disabled');
  }
  if (path === '/api/auth/callback' && method === 'GET') {
    return env.discordOAuthEnabled ? handleCallback(request, env, url) : redirect('/?auth=disabled');
  }

  let auth: { user: UserRow } | null = await getSessionUser(request, env);
  if (!auth && !env.discordOAuthEnabled) {
    const guestUser = await getGuestUser(request, env);
    if (guestUser) auth = { user: guestUser };
  }

  if (path === '/api/bootstrap' && method === 'GET') {
    return handleBootstrap(request, env, auth);
  }

  if (path === '/api/auth/logout' && method === 'POST') {
    if (!checkOrigin(request, env)) return json({ error: 'Forbidden' }, 403);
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

  if (path === '/api/wishes/me' && (method === 'PUT' || method === 'DELETE')) {
    if (!checkOrigin(request, env)) return json({ error: 'Forbidden' }, 403);
    if (!auth) {
      if (env.discordOAuthEnabled) return json({ error: 'Нужно войти через Discord' }, 401);
      if (method === 'DELETE') return json({ ok: true });
      const guest = await createGuestUser(request, env);
      const saved = await handleSaveWish(request, env, { user: guest.user });
      return withSetCookie(saved, guest.cookie);
    }
    if (method === 'PUT') return handleSaveWish(request, env, auth);
    return handleDeleteOwnWish(env, auth);
  }

  if (path === '/api/room-wishes/me' && (method === 'PUT' || method === 'DELETE')) {
    if (!checkOrigin(request, env)) return json({ error: 'Forbidden' }, 403);
    if (!auth) {
      if (env.discordOAuthEnabled) return json({ error: 'Нужно войти через Discord' }, 401);
      if (method === 'DELETE') return json({ ok: true });
      const guest = await createGuestUser(request, env);
      const saved = await handleSaveRoomWish(request, env, { user: guest.user });
      return withSetCookie(saved, guest.cookie);
    }
    if (method === 'PUT') return handleSaveRoomWish(request, env, auth);
    return handleDeleteOwnRoomWish(env, auth);
  }

  if (path.startsWith('/api/admin/')) {
    const overview = path === '/api/admin/overview' && method === 'GET';
    const settings = path === '/api/admin/settings' && method === 'PUT';
    const hide = method === 'POST' && path.match(/^\/api\/admin\/wishes\/(\d+)\/hide$/);
    const wish = method === 'DELETE' && path.match(/^\/api\/admin\/wishes\/(\d+)$/);
    const ban = method === 'POST' && path.match(/^\/api\/admin\/users\/(\d+)\/ban$/);
    if (!overview && !settings && !hide && !wish && !ban) return json({ error: 'Не найдено' }, 404);
    if (!checkOrigin(request, env)) return json({ error: 'Forbidden' }, 403);
    if (!auth) return json({ error: 'Нужно войти через Discord' }, 401);
    if (auth.user.is_admin !== 1) return json({ error: 'Недостаточно прав' }, 403);
    const actor = auth.user;

    if (overview) return handleAdminOverview(env);
    if (settings) return handleAdminSettings(request, env, actor);
    if (hide) return handleAdminHide(env, actor, Number(hide[1]), request);
    if (wish) return handleAdminDelete(env, actor, Number(wish[1]));
    if (ban) return handleAdminBan(env, actor, Number(ban[1]), request);
  }

  return json({ error: 'Не найдено' }, 404);
}

export async function handleRequest(
  request: Request,
  env: Env,
  url = new URL(request.url),
): Promise<Response> {
  let response: Response;
  try {
    response = await handleApi(request, env, url);
  } catch (error) {
    console.error('Unhandled API error', error);
    response = json({ error: 'Внутренняя ошибка сервера' }, 500);
  }
  addSecurityHeaders(request, response.headers);
  return response;
}

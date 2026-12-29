import type { ApiEnv } from '../config.ts';
import { statement } from '../database.ts';
import { cookieString, getCookie } from './cookies.ts';
import { redirect, safeNextPath } from './redirect.ts';
import { createSession, randomToken } from './session.ts';

const STATE_COOKIE = 'wt_oauth_state';
const NEXT_COOKIE = 'wt_oauth_next';
const DISCORD_API = 'https://discord.com/api/v10';
const DISCORD_UNKNOWN_MEMBER = 10007;

export function handleLogin(request: Request, env: ApiEnv, url: URL): Response {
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
  const cookies = [
    cookieString(request, STATE_COOKIE, state, { maxAge: 600 }),
    cookieString(request, NEXT_COOKIE, safeNext ?? '', { maxAge: safeNext ? 600 : 0 }),
  ];
  return redirect(`https://discord.com/oauth2/authorize?${params.toString()}`, cookies);
}

async function revokeDiscordAccess(env: ApiEnv, discordId: string): Promise<void> {
  await env.getDatabase().batch([
    statement('UPDATE users SET is_admin = 0 WHERE discord_id = ?', discordId),
    statement('DELETE FROM sessions WHERE user_id = (SELECT id FROM users WHERE discord_id = ?)', discordId),
  ], 'write');
}

export async function handleCallback(request: Request, env: ApiEnv, url: URL): Promise<Response> {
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
      fetch(`${DISCORD_API}/users/@me/guilds/${guildId}/member`, { headers: authHeaders, cache: 'no-store' }),
    ]);
    if (!userRes.ok) return redirect('/?auth=denied', clearOAuth);

    const profile = (await userRes.json()) as {
      id: string;
      username: string;
      global_name?: string | null;
      avatar?: string | null;
    };
    if (!memberRes.ok) {
      if (memberRes.status === 404) {
        const error: unknown = await memberRes.json().catch(() => null);
        if (error && typeof error === 'object' && 'code' in error && error.code === DISCORD_UNKNOWN_MEMBER) {
          await revokeDiscordAccess(env, profile.id);
        }
      }
      return redirect('/?auth=denied', clearOAuth);
    }
    const member = (await memberRes.json()) as { roles?: string[]; nick?: string | null };
    const roles = Array.isArray(member.roles) ? member.roles : [];
    if (env.discordRoleIds.length > 0 && !env.discordRoleIds.some((roleId) => roles.includes(roleId))) {
      await revokeDiscordAccess(env, profile.id);
      return redirect('/?auth=denied', clearOAuth);
    }

    const sessionCookie = await createSession(request, env, {
      discordId: profile.id,
      username: profile.username,
      // Prefer the member's server nickname inside our Discord guild over the global profile name.
      displayName: member.nick?.trim() || profile.global_name || profile.username,
      avatar: profile.avatar ?? null,
      isAdmin: env.adminRoleIds.some((roleId) => roles.includes(roleId)),
    });
    return redirect(safeNext, [...clearOAuth, sessionCookie]);
  } catch (err) {
    console.error('OAuth callback failed', err);
    return redirect('/?auth=error', clearOAuth);
  }
}

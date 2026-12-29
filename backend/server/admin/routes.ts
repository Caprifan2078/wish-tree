import type { ApiEnv } from '../config.ts';
import { json } from '../http.ts';
import { checkOrigin } from '../security.ts';
import { hasAdminAccess, type UserRow } from '../users.ts';
import { handleAdminOverview } from './overview.ts';
import { handleAdminSettings } from './settings.ts';
import { handleAdminBan } from './users.ts';
import { handleAdminDelete, handleAdminHide, handleAdminSpot } from './wishes.ts';

export async function handleAdminRoute(
  request: Request,
  env: ApiEnv,
  path: string,
  method: string,
  auth: { user: UserRow } | null,
): Promise<Response> {
  const overview = path === '/api/admin/overview' && method === 'GET';
  const settings = path === '/api/admin/settings' && method === 'PUT';
  const hide = method === 'POST' && path.match(/^\/api\/admin\/wishes\/(\d+)\/hide$/);
  const spot = method === 'PUT' && path.match(/^\/api\/admin\/wishes\/(\d+)\/spot$/);
  const wish = method === 'DELETE' && path.match(/^\/api\/admin\/wishes\/(\d+)$/);
  const ban = method === 'POST' && path.match(/^\/api\/admin\/users\/(\d+)\/ban$/);
  if (!overview && !settings && !hide && !spot && !wish && !ban) return json({ error: 'Не найдено' }, 404);
  if (!checkOrigin(request, env)) return json({ error: 'Forbidden' }, 403);
  if (!auth) return json({ error: 'Нужно войти через Discord' }, 401);
  if (!hasAdminAccess(auth.user, env)) return json({ error: 'Недостаточно прав' }, 403);
  const actor = auth.user;

  if (overview) return handleAdminOverview(env, actor);
  if (settings) return handleAdminSettings(request, env, actor);
  if (hide) return handleAdminHide(env, actor, Number(hide[1]), request);
  if (spot) return handleAdminSpot(env, actor, Number(spot[1]), request);
  if (wish) return handleAdminDelete(env, actor, Number(wish[1]));
  if (ban) return handleAdminBan(env, actor, Number(ban[1]), request);
  return json({ error: 'Не найдено' }, 404);
}

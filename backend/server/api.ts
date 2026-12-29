import { handleAdminRoute } from './admin/routes.ts';
import { handleDevLogin } from './auth/demo.ts';
import { handleCallback, handleLogin } from './auth/discord.ts';
import { getSessionUser, handleLogout } from './auth/session.ts';
import { handleBootstrap } from './bootstrap.ts';
import { isLoopbackHost, type ApiEnv } from './config.ts';
import { json } from './http.ts';
import { addSecurityHeaders, checkOrigin } from './security.ts';
import { handleVisit } from './users.ts';
import { handleDeleteOwnWish, handleSaveWish } from './wishes/square.ts';

async function handleApi(request: Request, env: ApiEnv, url: URL): Promise<Response> {
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const method = request.method.toUpperCase();
  if (path === '/api/health' && method === 'GET') return json({ ok: true });
  if (path === '/api/auth/dev' && method === 'GET') {
    if (!env.devAuth || !isLoopbackHost(url.hostname)) return json({ error: 'Not found' }, 404);
    return handleDevLogin(request, env);
  }
  if (path === '/api/auth/login' && method === 'GET') {
    return handleLogin(request, env, url);
  }
  if (path === '/api/auth/callback' && method === 'GET') {
    return handleCallback(request, env, url);
  }

  const auth = await getSessionUser(request, env);

  if (path === '/api/bootstrap' && method === 'GET') {
    return handleBootstrap(request, env, auth);
  }

  if (path === '/api/visit' && method === 'POST') {
    if (!checkOrigin(request, env)) return json({ error: 'Forbidden' }, 403);
    return handleVisit(env, auth);
  }

  if (path === '/api/auth/logout' && method === 'POST') {
    if (!checkOrigin(request, env)) return json({ error: 'Forbidden' }, 403);
    return handleLogout(request, env);
  }

  if (path === '/api/wishes/me' && (method === 'PUT' || method === 'DELETE')) {
    if (!checkOrigin(request, env)) return json({ error: 'Forbidden' }, 403);
    if (!auth) return json({ error: 'Нужно войти через Discord' }, 401);
    if (method === 'PUT') return handleSaveWish(request, env, auth);
    return handleDeleteOwnWish(env, auth);
  }

  if (path.startsWith('/api/admin/')) {
    return handleAdminRoute(request, env, path, method, auth);
  }

  return json({ error: 'Не найдено' }, 404);
}

export async function handleRequest(
  request: Request,
  env: ApiEnv,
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

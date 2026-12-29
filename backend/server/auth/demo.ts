import type { ApiEnv } from '../config.ts';
import { redirect, safeNextPath } from './redirect.ts';
import { createSession } from './session.ts';

export async function handleDevLogin(request: Request, env: ApiEnv): Promise<Response> {
  const url = new URL(request.url);
  const asParam = (url.searchParams.get('as') || 'user').trim().toLowerCase();
  let profile: {
    discordId: string;
    username: string;
    displayName: string;
    avatar: null;
    isAdmin: boolean;
  };
  if (asParam === 'admin') {
    profile = {
      discordId: 'dev-admin',
      username: 'admin',
      displayName: 'Админ',
      avatar: null,
      isAdmin: true,
    };
  } else {
    profile = {
      discordId: 'dev-user',
      username: 'guest',
      displayName: 'Гость',
      avatar: null,
      isAdmin: false,
    };
  }
  const cookie = await createSession(request, env, profile);
  const safeNext = safeNextPath(url.searchParams.get('next')) ?? '/';
  return redirect(safeNext, [cookie]);
}

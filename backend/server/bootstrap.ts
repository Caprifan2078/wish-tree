import type { Bootstrap } from '../shared/types.ts';
import { isLoopbackHost, type ApiEnv } from './config.ts';
import { all } from './database.ts';
import { json } from './http.ts';
import { loadSettings } from './settings.ts';
import { sessionUser, type UserRow } from './users.ts';
import { publicWish, type WishRow } from './wishes/public-wish.ts';
import { getOwnWishRow, publicWishSelect } from './wishes/square.ts';

export async function handleBootstrap(request: Request, env: ApiEnv, auth: { user: UserRow } | null): Promise<Response> {
  const db = env.getDatabase();
  const rows = await all<WishRow>(
    db,
    `${publicWishSelect()} WHERE w.hidden = 0 AND u.banned_at IS NULL ORDER BY w.slot ASC`,
  );
  const wishes = rows.map(publicWish);
  const settings = await loadSettings(env);
  const myRow = auth ? await getOwnWishRow(env, auth.user.id) : null;
  const myWish = myRow ? { ...publicWish(myRow), hidden: myRow.hidden === 1 } : null;
  const body: Bootstrap = {
    user: auth ? sessionUser(auth.user, env) : null,
    devMode: env.devAuth && isLoopbackHost(new URL(request.url).hostname),
    loginEnabled: Boolean(env.appOrigin && env.discordClientId && env.discordClientSecret && env.discordGuildId),
    wishes,
    myWish,
    settings,
    stats: { wishes: wishes.length, people: wishes.length },
  };
  return json(body);
}

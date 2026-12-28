import { createClient, type Client } from '@libsql/client/web';

let client: Client | undefined;

export function tursoDatabase(): Client {
  if (client) return client;
  const url = process.env.TURSO_DATABASE_URL?.trim();
  const authToken = process.env.TURSO_AUTH_TOKEN?.trim();
  if (!url || !authToken || !/^(libsql|https):\/\//i.test(url)) {
    throw new Error('Set TURSO_DATABASE_URL (libsql:// or https://) and TURSO_AUTH_TOKEN');
  }
  client = createClient({ url, authToken, intMode: 'number' });
  return client;
}

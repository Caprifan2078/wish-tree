import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createClient } from '@libsql/client';

export function localDatabase(databasePath = process.env.LOCAL_DATABASE_PATH?.trim() || '.data/wish-tree.sqlite') {
  const path = resolve(databasePath);
  mkdirSync(dirname(path), { recursive: true });
  return createClient({ url: pathToFileURL(path).href, intMode: 'number' });
}

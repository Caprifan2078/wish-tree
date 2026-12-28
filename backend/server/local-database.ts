import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createClient } from '@libsql/client';

export function localDatabasePath(databasePath = process.env.LOCAL_DATABASE_PATH?.trim() || '.data/wish-tree.sqlite') {
  return resolve(databasePath);
}

export function localDatabase(databasePath?: string) {
  const path = localDatabasePath(databasePath);
  mkdirSync(dirname(path), { recursive: true });
  return createClient({ url: pathToFileURL(path).href, intMode: 'number' });
}

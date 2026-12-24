import { randomUUID } from 'node:crypto';
import { mkdir, open, readFile, rename, rm } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { pipeline } from 'node:stream/promises';

async function checkDump(path: string): Promise<void> {
  const file = await open(path);
  try {
    const { size } = await file.stat();
    const length = Math.min(size, 256);
    const start = await file.read({ buffer: Buffer.alloc(length), position: 0 });
    const end = await file.read({ buffer: Buffer.alloc(length), position: size - length });
    if (
      !/^PRAGMA foreign_keys=OFF;\s+BEGIN TRANSACTION;/i.test(start.buffer.toString('utf8', 0, start.bytesRead)) ||
      !/\nCOMMIT;\s*$/i.test(end.buffer.toString('utf8', 0, end.bytesRead))
    ) {
      throw new Error('Turso returned an incomplete or invalid SQL dump.');
    }
  } finally {
    await file.close();
  }
}

const args = process.argv.slice(2);
const restoreLocal = args[0] === '--restore-local';
if (restoreLocal) args.shift();
const [outputDirectory = join(import.meta.dirname, '..', 'dumps'), ...extra] = args;
if (extra.length) throw new Error('Usage: node scripts/dump.ts [--restore-local] [output directory]');

const database = URL.parse((process.env.TURSO_DATABASE_URL?.trim() ?? '').replace(/^libsql:\/\//i, 'https://'));
const token = process.env.TURSO_AUTH_TOKEN?.trim();
if (database?.protocol !== 'https:' || !token) {
  throw new Error('Set TURSO_DATABASE_URL (libsql:// or https://) and TURSO_AUTH_TOKEN in .env.db.production.local or the environment.');
}

const endpoint = new URL('/dump', database.origin);
const directory = resolve(outputDirectory);
await mkdir(directory, { recursive: true, mode: 0o700 });
const timestamp = new Date().toISOString().replaceAll(':', '-');
const path = join(directory, `wish-tree-${timestamp}-${randomUUID()}.sql`);
const pendingPath = `${path}.partial`;

console.log(`Downloading SQL dump from ${endpoint.host}`);
const response = await fetch(endpoint, {
  headers: { Authorization: `Bearer ${token}` },
  redirect: 'error',
}).catch(() => {
  throw new Error(`Could not request the SQL dump from ${endpoint.host}.`);
});
if (response.status !== 200 || !response.body) {
  await response.body?.cancel();
  throw new Error(`Turso dump request failed (HTTP ${response.status}).`);
}

const pendingFile = await open(pendingPath, 'wx', 0o600);
try {
  await pipeline(response.body, pendingFile.createWriteStream());
  await checkDump(pendingPath);
  await rename(pendingPath, path);
} catch (error) {
  await pendingFile.close();
  await rm(pendingPath, { force: true });
  throw error;
}
console.log(`SQL dump saved to ${path}`);

if (restoreLocal) {
  // Load local settings only after downloading with the production configuration.
  try {
    process.loadEnvFile('.env.local');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
  }

  const { localDatabasePath } = await import('../server/local-database.ts');
  const { backup, DatabaseSync } = await import('node:sqlite');
  const localPath = localDatabasePath();
  const dump = await readFile(path, 'utf8');
  const staged = new DatabaseSync(':memory:');
  try {
    staged.exec(dump);
    if (staged.prepare('PRAGMA integrity_check').get()?.integrity_check !== 'ok') {
      throw new Error('The imported SQL dump failed the SQLite integrity check.');
    }
    if (staged.prepare('PRAGMA foreign_key_check').get()) {
      throw new Error('The imported SQL dump contains foreign key violations.');
    }

    await mkdir(dirname(localPath), { recursive: true, mode: 0o700 });
    try {
      await backup(staged, localPath);
    } catch (error) {
      throw new Error(`Could not replace the local SQLite database at ${localPath}.`, { cause: error });
    }
  } finally {
    staged.close();
  }
  console.log(`Local SQLite database refreshed at ${localPath}`);
}

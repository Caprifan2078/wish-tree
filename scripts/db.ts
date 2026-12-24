import { readdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { first, statement, writeTransaction } from '../server/database.ts';
import { localDatabase } from '../server/local-database.ts';
import { tursoDatabase } from '../server/turso.ts';
import { saveTursoDump } from './turso-dump.ts';

const [command, ...args] = process.argv.slice(2);
const { values } = parseArgs({
  args,
  options: {
    target: { type: 'string' },
    'database-path': { type: 'string' },
  },
});
const production = values.target === 'production';
const remote = production || values.target === 'remote';
const localPath = values['database-path'];
const migrate = command === 'migrate' && (values.target === undefined || remote) &&
  (localPath === undefined || (!remote && localPath.trim() !== ''));
const seed = command === 'seed' && args.length === 0;
if (!migrate && !seed) {
  throw new Error('Use npm run db:migrate [-- --database-path <path> | -- --target=remote], npm run db:migrate:production, or npm run db:seed');
}

if (!remote) {
  try {
    process.loadEnvFile('.env');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
  }
}

if (production) await saveTursoDump();

const db = remote ? tursoDatabase() : localDatabase(localPath);
try {
  if (remote) {
    const url = URL.parse(process.env.TURSO_DATABASE_URL ?? '');
    if (url) console.log(`Remote database: ${url.host}`);
  } else if (localPath) {
    console.log(`Local database: ${resolve(localPath)}`);
  }
  if (seed) {
    const sql = await readFile(new URL('../seed/dev-seed.sql', import.meta.url), 'utf8');
    await writeTransaction(db, (tx) => tx.executeMultiple(sql));
    console.log('Local demo data loaded');
  } else {
    const migrations = new URL('../migrations/', import.meta.url);
    const names = (await readdir(migrations)).filter((name) => name.endsWith('.sql')).sort();
    await db.execute(`CREATE TABLE IF NOT EXISTS schema_migrations (
      name TEXT PRIMARY KEY NOT NULL,
      applied_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`);
    for (const name of names) {
      const sql = await readFile(new URL(name, migrations), 'utf8');
      const applied = await writeTransaction(db, async (tx) => {
        if (await first(tx, 'SELECT name FROM schema_migrations WHERE name = ?', [name])) return false;
        await tx.executeMultiple(sql);
        await tx.execute(statement('INSERT INTO schema_migrations (name) VALUES (?)', name));
        return true;
      });
      if (applied) console.log(`Applied ${name}`);
    }
    console.log('Database is up to date');
  }
} finally {
  db.close();
}

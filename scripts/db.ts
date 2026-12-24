import { readdir, readFile } from 'node:fs/promises';
import { first, statement, writeTransaction } from '../server/database.ts';
import { localDatabase } from '../server/local-database.ts';
import { tursoDatabase } from '../server/turso.ts';

const [command, target, ...extra] = process.argv.slice(2);
const migrate = command === 'migrate' && (target === undefined || target === '--target=remote');
const seed = command === 'seed' && target === undefined;
if (extra.length || (!migrate && !seed)) {
  throw new Error('Use npm run db:migrate [-- --target=remote] or npm run db:seed');
}

const db = target === '--target=remote' ? tursoDatabase() : localDatabase();
try {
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

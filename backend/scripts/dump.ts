import { mkdir, readFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { saveTursoDump } from './turso-dump.ts';

const args = process.argv.slice(2);
const restoreLocal = args[0] === '--restore-local';
if (restoreLocal) args.shift();
const [outputDirectory, ...extra] = args;
if (extra.length) throw new Error('Usage: node backend/scripts/dump.ts [--restore-local] [output directory]');

try {
  process.loadEnvFile('.env');
} catch (error) {
  if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
}

const path = await saveTursoDump(outputDirectory);

if (restoreLocal) {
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

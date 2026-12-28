import type { Client, InStatement, InValue, Transaction } from '@libsql/client/web';

type Executor = Pick<Client, 'execute'>;

export async function all<T>(db: Executor, sql: string, args: InValue[] = []): Promise<T[]> {
  const { rows } = await db.execute({ sql, args });
  return rows as unknown as T[];
}

export async function first<T>(db: Executor, sql: string, args: InValue[] = []): Promise<T | null> {
  return (await all<T>(db, sql, args))[0] ?? null;
}

export function statement(sql: string, ...args: InValue[]): InStatement {
  return { sql, args };
}

export async function writeTransaction<T>(
  db: Client,
  run: (tx: Transaction) => Promise<T>,
): Promise<T> {
  const tx = await db.transaction('write');
  try {
    const result = await run(tx);
    await tx.commit();
    return result;
  } catch (error) {
    await tx.rollback();
    throw error;
  } finally {
    tx.close();
  }
}

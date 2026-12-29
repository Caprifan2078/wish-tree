import type { PublicSettings } from '../shared/types.ts';
import type { ApiEnv } from './config.ts';
import { all } from './database.ts';

export async function loadSettings(env: ApiEnv): Promise<PublicSettings> {
  const rows = await all<{ key: string; value: string }>(env.getDatabase(), 'SELECT key, value FROM settings');
  const map: Record<string, string> = {};
  for (const row of rows) map[row.key] = row.value;
  return {
    announcement: (map.announcement ?? '').slice(0, 300),
    submissionsOpen: map.submissions_open !== '0',
  };
}

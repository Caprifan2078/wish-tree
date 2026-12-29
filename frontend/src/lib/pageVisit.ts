import { api } from './api';
import { isOfflineArchive } from './export3d';

let pageVisit: Promise<void> | undefined;

export function recordPageVisit(): Promise<void> {
  if (isOfflineArchive()) return Promise.resolve();

  pageVisit ??= api<void>('/api/visit', { method: 'POST', keepalive: true }).catch(() => undefined);
  return pageVisit;
}

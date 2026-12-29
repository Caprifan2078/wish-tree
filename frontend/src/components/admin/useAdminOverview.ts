import { useCallback, useEffect, useState } from 'react';
import type { AdminOverview, Bootstrap } from '../../../../backend/shared/types';
import { api, ApiError } from '../../lib/api';
import { recordPageVisit } from '../../lib/pageVisit';
import type { AdminAuthState } from './AdminAccess';

export type AdminAction = (key: string, action: () => Promise<unknown>, success: string) => Promise<void>;

export function useAdminOverview() {
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [authState, setAuthState] = useState<AdminAuthState>('loading');
  const [deniedStatus, setDeniedStatus] = useState(401);
  const [devMode, setDevMode] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const [submissionsOpen, setSubmissionsOpen] = useState(true);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 4200);
  }, []);

  const loadOverview = useCallback(async () => {
    try {
      const data = await api<AdminOverview>('/api/admin/overview');
      setOverview(data);
      setAnnouncement(data.settings.announcement);
      setSubmissionsOpen(data.settings.submissionsOpen);
      setAuthState('ok');
      setLoadError(null);
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        setDeniedStatus(err.status);
        setAuthState('denied');
        try {
          const bootstrap = await api<Bootstrap>('/api/bootstrap');
          setDevMode(bootstrap.devMode);
        } catch {
          setDevMode(false);
        }
      } else {
        setLoadError(err instanceof Error ? err.message : 'Не удалось загрузить данные');
        setAuthState('error');
      }
    }
  }, []);

  useEffect(() => {
    void recordPageVisit().then(loadOverview);
  }, [loadOverview]);

  const act = useCallback(
    async (key: string, action: () => Promise<unknown>, success: string) => {
      setBusyKey(key);
      try {
        await action();
        await loadOverview();
        showToast(success);
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Не удалось выполнить действие');
      } finally {
        setBusyKey(null);
      }
    },
    [loadOverview, showToast],
  );

  const handleLogout = async () => {
    try {
      await api('/api/auth/logout', { method: 'POST' });
      window.location.href = '/';
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Не удалось выйти');
    }
  };

  return {
    overview,
    authState,
    deniedStatus,
    devMode,
    loadError,
    loadOverview,
    handleLogout,
    announcement,
    setAnnouncement,
    submissionsOpen,
    setSubmissionsOpen,
    toast,
    showToast,
    busyKey,
    act,
  };
}

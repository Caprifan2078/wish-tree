import { useCallback, useEffect, useState } from 'react';
import type { Bootstrap } from '../../../../backend/shared/types';
import { api } from '../../lib/api';

const AUTH_MESSAGES: Record<string, string> = {
  ok: 'Добро пожаловать! Теперь можно повесить игрушку на ёлку.',
  denied: 'Для входа нужно быть участником Discord-сервера Tsarskaya Army и иметь роль для доступа.',
  error: 'Не удалось войти через Discord. Попробуй ещё раз или напиши администратору.',
  unconfigured: 'Вход через Discord ещё не подключён: администратору нужно добавить ключи Discord в настройки сайта.',
  banned: 'Твой аккаунт заблокирован администратором.',
};

export function useHomeSession(onLogout: () => void) {
  const [data, setData] = useState<Bootstrap | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [busyLogout, setBusyLogout] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const state = await api<Bootstrap>('/api/bootstrap', { cache: 'no-store' });
      setData(state);
      setLoadError(null);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Не удалось загрузить ёлку');
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const auth = params.get('auth');
    if (auth && auth !== 'ok') {
      setToast(AUTH_MESSAGES[auth] ?? AUTH_MESSAGES.error);
    } else if (auth === 'ok') {
      setToast(AUTH_MESSAGES.ok);
    }
    if (auth) {
      params.delete('auth');
      const query = params.toString();
      window.history.replaceState(null, '', window.location.pathname + (query ? `?${query}` : ''));
    }
    void refresh();
  }, [refresh]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 6500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleLogout = async () => {
    setBusyLogout(true);
    try {
      await api('/api/auth/logout', { method: 'POST' });
      setData((state) => state && { ...state, user: null, myWish: null, myRoomWish: null });
      onLogout();
      await refresh();
      setToast('Ты вышел(ла) из аккаунта.');
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Не удалось выйти');
    } finally {
      setBusyLogout(false);
    }
  };

  return { data, loadError, refresh, toast, setToast, busyLogout, handleLogout };
}

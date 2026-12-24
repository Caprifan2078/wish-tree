import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  badgeInfo,
  type AdminOverview,
  type AdminUser,
  type AdminWish,
  type AuditEntry,
  type Bootstrap,
  type WishSpot,
} from '../../shared/types';
import { defaultSpotForSlot } from '../../shared/placement';
import { api, ApiError } from '../lib/api';
import { downloadWishArchive } from '../lib/exportHtml';
import { download3DWishArchive } from '../lib/export3d';
import Avatar from './Avatar';
import SpotPicker from './SpotPicker';

type Tab = 'wishes' | 'users' | 'settings' | 'audit';

const AUDIT_LABELS: Record<string, string> = {
  'wish.hide': 'скрыл(а) пожелание',
  'wish.unhide': 'вернул(а) пожелание',
  'wish.delete': 'удалил(а) пожелание',
  'wish.spot': 'переместил(а) игрушку',
  'user.ban': 'забанил(а) пользователя',
  'user.unban': 'разбанил(а) пользователя',
  'settings.update': 'изменил(а) настройки',
};

function formatDate(value: string | null): string {
  if (!value) return '—';
  const iso = value.includes('T') ? value : `${value.replace(' ', 'T')}Z`;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function actionIcon(entry: AuditEntry): string {
  if (entry.action === 'wish.delete') return '🗑';
  if (entry.action === 'wish.hide') return '🙈';
  if (entry.action === 'wish.unhide') return '👁';
  if (entry.action === 'wish.spot') return '📍';
  if (entry.action === 'user.ban') return '⛔';
  if (entry.action === 'user.unban') return '✅';
  return '⚙️';
}

export default function AdminPage() {
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [authState, setAuthState] = useState<
    'loading' | 'ok' | 'denied' | 'error'
  >('loading');
  const [deniedStatus, setDeniedStatus] = useState(401);
  const [devMode, setDevMode] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('wishes');
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [exporting3d, setExporting3d] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [spotTarget, setSpotTarget] = useState<AdminWish | null>(null);
  const [spotDraft, setSpotDraft] = useState<WishSpot | null>(null);
  const [banTarget, setBanTarget] = useState<AdminUser | null>(null);
  const [banReason, setBanReason] = useState('');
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
    void loadOverview();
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

  const q = search.trim().toLowerCase();
  const filteredWishes = useMemo(
    () =>
      (overview?.wishes ?? []).filter(
        (w) =>
          !q ||
          w.nickname.toLowerCase().includes(q) ||
          w.username.toLowerCase().includes(q) ||
          w.text.toLowerCase().includes(q) ||
          w.discordId.toLowerCase().includes(q),
      ),
    [overview, q],
  );
  const filteredUsers = useMemo(
    () =>
      (overview?.users ?? []).filter(
        (u) =>
          !q ||
          u.nickname.toLowerCase().includes(q) ||
          u.username.toLowerCase().includes(q) ||
          u.discordId.toLowerCase().includes(q),
      ),
    [overview, q],
  );

  const handleLogout = async () => {
    try {
      await api('/api/auth/logout', { method: 'POST' });
      window.location.href = '/';
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Не удалось выйти');
    }
  };

  if (authState === 'loading') {
    return (
      <div className="admin-page">
        <div className="admin-center">
          <div className="loader-title">Админ-панель</div>
          <div className="loader-sub">Проверяем доступ…</div>
        </div>
      </div>
    );
  }

  if (authState === 'error') {
    return (
      <div className="admin-page">
        <div className="admin-center">
          <div className="loader-title">Не удалось загрузить</div>
          <div className="loader-sub">{loadError}</div>
          <div className="admin-center-actions">
            <button className="btn btn-primary" onClick={() => void loadOverview()}>
              Повторить
            </button>
            <a className="btn btn-ghost" href="/">
              На ёлку
            </a>
          </div>
        </div>
      </div>
    );
  }

  if (authState === 'denied' || !overview) {
    return (
      <div className="admin-page">
        <div className="admin-center">
          <a className="back-link" href="/">
            ← На ёлку
          </a>
          <div className="loader-title">Админ-панель</div>
          <div className="loader-sub">
            {deniedStatus === 403
              ? 'Этот аккаунт не является администратором. Войди под аккаунтом администратора.'
              : 'Чтобы управлять ёлкой, войди как администратор.'}
          </div>
          <div className="admin-center-actions">
            <a className="btn btn-primary" href="/api/auth/login?next=%2Fadmin">
              Войти через Discord
            </a>
            {devMode && (
              <>
                <a className="btn btn-ghost" href="/api/auth/dev?as=admin&next=/admin">
                  Демо-вход: админ
                </a>
                <a className="btn btn-ghost" href="/api/auth/dev?as=user&next=/admin">
                  Демо-вход: гость
                </a>
              </>
            )}
          </div>
          <p className="admin-note">
            Доступ к админке даёт любая роль Discord из списка <code>ADMIN_ROLE_IDS</code>.
          </p>
        </div>
      </div>
    );
  }

  const setHide = (wish: AdminWish) => {
    void act(
      `hide-${wish.id}`,
      () =>
        api(`/api/admin/wishes/${wish.id}/hide`, {
          method: 'POST',
          body: JSON.stringify({ hidden: !wish.hidden }),
        }),
      wish.hidden ? 'Пожелание возвращено на ёлку' : 'Пожелание скрыто с ёлки',
    );
  };

  const removeWish = (wish: AdminWish) => {
    if (confirmDeleteId !== wish.id) {
      setConfirmDeleteId(wish.id);
      window.setTimeout(() => {
        setConfirmDeleteId((current) => (current === wish.id ? null : current));
      }, 4000);
      return;
    }
    setConfirmDeleteId(null);
    void act(
      `delete-${wish.id}`,
      () => api(`/api/admin/wishes/${wish.id}`, { method: 'DELETE' }),
      'Пожелание удалено навсегда',
    );
  };

  const openSpot = (wish: AdminWish) => {
    setSpotTarget(wish);
    setSpotDraft(wish.spot);
  };

  const submitSpot = async () => {
    if (!spotTarget) return;
    const target = spotTarget;
    setSpotTarget(null);
    await act(
      `spot-${target.id}`,
      () =>
        api(`/api/admin/wishes/${target.id}/spot`, {
          method: 'PUT',
          body: JSON.stringify({ spot: spotDraft }),
        }),
      'Место игрушки обновлено',
    );
  };

  const unban = (user: AdminUser) => {
    void act(
      `ban-${user.id}`,
      () =>
        api(`/api/admin/users/${user.id}/ban`, {
          method: 'POST',
          body: JSON.stringify({ ban: false }),
        }),
      'Пользователь разбанен',
    );
  };

  const submitBan = async () => {
    if (!banTarget) return;
    const target = banTarget;
    setBanTarget(null);
    await act(
      `ban-${target.id}`,
      () =>
        api(`/api/admin/users/${target.id}/ban`, {
          method: 'POST',
          body: JSON.stringify({ ban: true, reason: banReason }),
        }),
      'Пользователь забанен',
    );
    setBanReason('');
  };

  const saveSettings = () => {
    void act(
      'settings',
      () =>
        api('/api/admin/settings', {
          method: 'PUT',
          body: JSON.stringify({ announcement, submissionsOpen }),
        }),
      'Настройки сохранены',
    );
  };

  const handleExport3dArchive = async () => {
    if (exporting3d) return;
    setExporting3d(true);
    try {
      await download3DWishArchive();
      showToast('3D-архив скачан — один HTML-файл со всеми пожеланиями, откроется без интернета');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Не удалось собрать 3D-архив');
    } finally {
      setExporting3d(false);
    }
  };

  const handleExportArchive = async () => {
    if (!overview || exporting) return;
    setExporting(true);
    try {
      await downloadWishArchive(overview.wishes);
      showToast('Архив с 2D-ёлкой скачан — файл открывается без интернета');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Не удалось собрать архив');
    } finally {
      setExporting(false);
    }
  };

  const tabs: Array<{ id: Tab; label: string; count?: number }> = [
    { id: 'wishes', label: 'Пожелания', count: overview.stats.wishes },
    { id: 'users', label: 'Пользователи', count: overview.stats.users },
    { id: 'settings', label: 'Настройки' },
    { id: 'audit', label: 'Журнал', count: overview.audit.length },
  ];

  return (
    <div className="admin-page">
      <div className="admin-shell">
        <header className="admin-header">
          <div>
            <a className="back-link" href="/">
              ← На ёлку
            </a>
            <h1 className="admin-title">Админ-панель</h1>
            <p className="admin-subtitle">Управление пожеланиями, пользователями и порядком на ёлке</p>
          </div>
          <div className="admin-header-actions">
            <button
              className="btn btn-primary btn-small"
              onClick={() => void handleExportArchive()}
              disabled={exporting}
              title="Скачать один HTML-файл с 2D-ёлкой и всеми пожеланиями — откроется офлайн"
            >
              {exporting ? 'Собираю архив…' : '⬇ Скачать 2D-ёлку (HTML)'}
            </button>
            <button
              className="btn btn-primary btn-small"
              onClick={() => void handleExport3dArchive()}
              disabled={exporting3d}
              title="Скачать один HTML-файл с 3D-ёлкой и всеми пожеланиями — откроется офлайн"
            >
              {exporting3d ? 'Собираю 3D-архив…' : '⬇ Скачать 3D-ёлку (HTML)'}
            </button>
            <button className="btn btn-ghost btn-small" onClick={() => void handleLogout()}>
              Выйти
            </button>
          </div>
        </header>

        <section className="stat-grid" aria-label="Статистика">
          <div className="stat-card">
            <div className="stat-value">{overview.stats.visible}</div>
            <div className="stat-label">видимых пожеланий</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{overview.stats.wishes}</div>
            <div className="stat-label">всего пожеланий</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{overview.stats.hidden}</div>
            <div className="stat-label">скрыто</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{overview.stats.users}</div>
            <div className="stat-label">пользователей</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{overview.stats.banned}</div>
            <div className="stat-label">забанено</div>
          </div>
        </section>

        <nav className="admin-tabs" aria-label="Разделы админки">
          {tabs.map((t) => (
            <button
              key={t.id}
              className={`admin-tab ${tab === t.id ? 'active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              {t.label}
              {typeof t.count === 'number' && <span className="tab-count">{t.count}</span>}
            </button>
          ))}
        </nav>

        {tab === 'wishes' && (
          <section className="admin-panel">
            <div className="admin-toolbar">
              <input
                className="admin-search"
                type="search"
                placeholder="Поиск по нику, тексту или Discord ID…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <span className="admin-toolbar-info">
                {filteredWishes.length} из {overview.wishes.length}
              </span>
            </div>
            {filteredWishes.length === 0 ? (
              <div className="admin-empty">Ничего не найдено.</div>
            ) : (
              <div className="table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Автор</th>
                      <th>Пожелание</th>
                      <th>Статус</th>
                      <th>Изменено</th>
                      <th>Действия</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredWishes.map((wish) => (
                      <tr key={wish.id} className={wish.hidden ? 'row-muted' : ''}>
                        <td>
                          <div className="cell-user">
                            <Avatar url={wish.avatarUrl} nickname={wish.nickname} size={34} />
                            <div>
                              <div className="cell-name">{wish.nickname}</div>
                              <div className="cell-sub">
                                @{wish.username} · {wish.discordId}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="admin-wish-text">{wish.text}</div>
                          <div className="cell-sub admin-wish-meta">
                            <span
                              className="ornament-dot small"
                              style={{ background: wish.color }}
                            />
                            {badgeInfo(wish.badge).image && (
                              <img
                                className="admin-badge-mini"
                                src={badgeInfo(wish.badge).image!}
                                alt={badgeInfo(wish.badge).label}
                              />
                            )}
                            #{wish.slot} ·{' '}
                            {badgeInfo(wish.badge).image
                              ? badgeInfo(wish.badge).label
                              : wish.shape}
                          </div>
                        </td>
                        <td>
                          <div className="badge-row">
                            {wish.hidden ? (
                              <span className="badge badge-muted">скрыто</span>
                            ) : (
                              <span className="badge badge-ok">на ёлке</span>
                            )}
                            {wish.banned && <span className="badge badge-danger">автор забанен</span>}
                          </div>
                        </td>
                        <td className="cell-date">{formatDate(wish.updatedAt)}</td>
                        <td>
                          <div className="row-actions">
                            <button
                              className="btn btn-ghost btn-tiny"
                              onClick={() => openSpot(wish)}
                              disabled={busyKey === `spot-${wish.id}`}
                            >
                              Место
                            </button>
                            <button
                              className="btn btn-ghost btn-tiny"
                              onClick={() => setHide(wish)}
                              disabled={busyKey === `hide-${wish.id}`}
                            >
                              {wish.hidden ? 'Показать' : 'Скрыть'}
                            </button>
                            <button
                              className={`btn btn-tiny ${
                                confirmDeleteId === wish.id ? 'btn-danger' : 'btn-danger-ghost'
                              }`}
                              onClick={() => removeWish(wish)}
                              disabled={busyKey === `delete-${wish.id}`}
                            >
                              {confirmDeleteId === wish.id ? 'Точно удалить?' : 'Удалить'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {tab === 'users' && (
          <section className="admin-panel">
            <div className="admin-toolbar">
              <input
                className="admin-search"
                type="search"
                placeholder="Поиск по нику или Discord ID…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <span className="admin-toolbar-info">
                {filteredUsers.length} из {overview.users.length}
              </span>
            </div>
            {filteredUsers.length === 0 ? (
              <div className="admin-empty">Ничего не найдено.</div>
            ) : (
              <div className="table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Пользователь</th>
                      <th>Discord ID</th>
                      <th>Статус</th>
                      <th>Пожелание</th>
                      <th>Последний вход</th>
                      <th>Действия</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((user) => (
                      <tr key={user.id} className={user.banned ? 'row-muted' : ''}>
                        <td>
                          <div className="cell-user">
                            <Avatar url={user.avatarUrl} nickname={user.nickname} size={34} />
                            <div>
                              <div className="cell-name">{user.nickname}</div>
                              <div className="cell-sub">@{user.username}</div>
                            </div>
                          </div>
                        </td>
                        <td className="cell-mono">{user.discordId}</td>
                        <td>
                          <div className="badge-row">
                            {user.isAdmin && <span className="badge badge-gold">админ</span>}
                            {user.banned ? (
                              <span className="badge badge-danger">забанен</span>
                            ) : (
                              <span className="badge badge-ok">активен</span>
                            )}
                          </div>
                          {user.banned && user.banReason && (
                            <div className="cell-sub">Причина: {user.banReason}</div>
                          )}
                        </td>
                        <td>{user.hasWish ? 'есть' : '—'}</td>
                        <td className="cell-date">{formatDate(user.lastLoginAt)}</td>
                        <td>
                          {user.banned ? (
                            <button
                              className="btn btn-ghost btn-tiny"
                              onClick={() => unban(user)}
                              disabled={busyKey === `ban-${user.id}`}
                            >
                              Разбанить
                            </button>
                          ) : (
                            <button
                              className="btn btn-danger-ghost btn-tiny"
                              onClick={() => {
                                setBanReason('');
                                setBanTarget(user);
                              }}
                              disabled={busyKey === `ban-${user.id}`}
                            >
                              Забанить
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {tab === 'settings' && (
          <section className="admin-panel settings-panel">
            <div className="setting-row">
              <div>
                <div className="setting-title">Приём пожеланий открыт</div>
                <div className="setting-sub">
                  Если выключить, пользователи не смогут добавлять и менять пожелания (админ — сможет).
                </div>
              </div>
              <label className="switch">
                <input
                  type="checkbox"
                  checked={submissionsOpen}
                  onChange={(e) => setSubmissionsOpen(e.target.checked)}
                />
                <span className="switch-track" />
              </label>
            </div>

            <div className="setting-row column">
              <div>
                <div className="setting-title">Объявление на главной</div>
                <div className="setting-sub">
                  Появится плашкой под шапкой ёлки. Оставь пустым, чтобы скрыть.
                </div>
              </div>
              <textarea
                className="admin-announcement"
                value={announcement}
                maxLength={300}
                rows={3}
                onChange={(e) => setAnnouncement(e.target.value)}
                placeholder="Например: Ёлка открыта до 14 января — успей загадать желание!"
              />
              <div className="field-meta">
                <span className="hint">{announcement.length} / 300</span>
              </div>
            </div>

            <div className="modal-actions">
              <span className="flex-spacer" />
              <button
                className="btn btn-primary"
                onClick={saveSettings}
                disabled={busyKey === 'settings'}
              >
                {busyKey === 'settings' ? 'Сохраняю…' : 'Сохранить настройки'}
              </button>
            </div>
          </section>
        )}

        {tab === 'audit' && (
          <section className="admin-panel">
            {overview.audit.length === 0 ? (
              <div className="admin-empty">Пока никаких действий не было.</div>
            ) : (
              <ul className="audit-list">
                {overview.audit.map((entry) => (
                  <li key={entry.id} className="audit-item">
                    <span className="audit-icon">{actionIcon(entry)}</span>
                    <div className="audit-body">
                      <div>
                        <strong>{entry.actor}</strong>{' '}
                        {AUDIT_LABELS[entry.action] ?? entry.action}
                        {entry.target && <span className="audit-target"> {entry.target}</span>}
                      </div>
                      {entry.details && <div className="audit-details">{entry.details}</div>}
                    </div>
                    <time className="audit-time">{formatDate(entry.createdAt)}</time>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </div>

      {spotTarget && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => e.target === e.currentTarget && setSpotTarget(null)}
        >
          <div
            className="wish-modal spot-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Место игрушки на ёлке"
          >
            <h2 className="modal-title">Место игрушки</h2>
            <p className="modal-sub">
              {spotTarget.nickname}: «{spotTarget.text.slice(0, 90)}
              {spotTarget.text.length > 90 ? '…' : ''}»
            </p>
            <div className="field-label spot-label">
              Место на ёлке
              <span className="spot-label-hint">перетащи шарик туда, куда хочется</span>
            </div>
            <SpotPicker
              value={spotDraft}
              preview={defaultSpotForSlot(spotTarget.slot)}
              onChange={setSpotDraft}
              color={spotTarget.color}
              shape={spotTarget.shape}
              badgeImage={badgeInfo(spotTarget.badge).image ?? null}
            />
            <div className="modal-actions">
              <button
                className="btn btn-ghost btn-tiny"
                onClick={() => setSpotDraft(null)}
                disabled={spotDraft === null}
              >
                По умолчанию
              </button>
              <span className="flex-spacer" />
              <button className="btn btn-ghost" onClick={() => setSpotTarget(null)}>
                Отмена
              </button>
              <button
                className="btn btn-primary"
                onClick={() => void submitSpot()}
                disabled={busyKey === `spot-${spotTarget.id}`}
              >
                {busyKey === `spot-${spotTarget.id}` ? 'Сохраняю…' : 'Сохранить место'}
              </button>
            </div>
          </div>
        </div>
      )}

      {banTarget && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => e.target === e.currentTarget && setBanTarget(null)}
        >
          <div className="wish-modal ban-modal" role="dialog" aria-modal="true">
            <h2 className="modal-title">Забанить {banTarget.nickname}?</h2>
            <p className="modal-sub">
              Пожелание исчезнет с ёлки, активные сессии завершатся. Пользователь сможет смотреть
              ёлку, но не сможет писать.
            </p>
            <label className="field-label" htmlFor="ban-reason">
              Причина (необязательно, видна админам)
            </label>
            <textarea
              id="ban-reason"
              className="wish-textarea"
              rows={3}
              value={banReason}
              maxLength={200}
              onChange={(e) => setBanReason(e.target.value)}
              placeholder="Спам, оскорбления, взлом…"
            />
            <div className="modal-actions">
              <span className="flex-spacer" />
              <button className="btn btn-ghost" onClick={() => setBanTarget(null)}>
                Отмена
              </button>
              <button className="btn btn-danger" onClick={() => void submitBan()}>
                Забанить
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="toast admin-toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}

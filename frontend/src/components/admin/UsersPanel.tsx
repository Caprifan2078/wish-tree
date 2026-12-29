import { useMemo } from 'react';
import type { AdminUser } from '../../../../backend/shared/types';
import Avatar from '../Avatar';
import { AdminSearch } from './AdminSearch';
import { formatDate, parseDate } from './formatDate';

interface UsersPanelProps {
  users: AdminUser[];
  currentUserId: number;
  search: string;
  onSearch: (value: string) => void;
  sortByVisit: boolean;
  onSortByVisit: (value: boolean) => void;
  busyKey: string | null;
  openBan: (user: AdminUser) => void;
  unban: (user: AdminUser) => void;
}

export function UsersPanel({
  users, currentUserId, search, onSearch, sortByVisit, onSortByVisit, busyKey, openBan, unban,
}: UsersPanelProps) {
  const q = search.trim().toLowerCase();
  const visibleUsers = useMemo(() => {
    const matches = users.filter(
      (u) =>
        !q ||
        u.nickname.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q) ||
        u.discordId.toLowerCase().includes(q),
    );
    if (sortByVisit) {
      matches.sort((a, b) => {
        const first = parseDate(a.lastVisitAt) ?? -Infinity;
        const second = parseDate(b.lastVisitAt) ?? -Infinity;
        return first === second ? 0 : second - first;
      });
    }
    return matches;
  }, [users, q, sortByVisit]);

  return (
    <section className="admin-panel">
      <AdminSearch
        search={search}
        onSearch={onSearch}
        placeholder="Поиск по нику или Discord ID…"
        shown={visibleUsers.length}
        total={users.length}
      >
        <label className="admin-visit-sort">
          <input
            type="checkbox"
            checked={sortByVisit}
            onChange={(event) => onSortByVisit(event.target.checked)}
          />
          По дате посещения
        </label>
      </AdminSearch>
      {visibleUsers.length === 0 ? (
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
                <th aria-sort={sortByVisit ? 'descending' : undefined}>Последнее посещение</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {visibleUsers.map((user) => (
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
                  <td className="cell-date">{formatDate(user.lastVisitAt)}</td>
                  <td>
                    {user.banned ? (
                      <button
                        className="btn btn-ghost btn-tiny"
                        onClick={() => unban(user)}
                        disabled={busyKey === `ban-${user.id}`}
                      >
                        Разбанить
                      </button>
                    ) : !user.isAdmin && user.id !== currentUserId && (
                      <button
                        className="btn btn-danger-ghost btn-tiny"
                        onClick={() => openBan(user)}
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
  );
}

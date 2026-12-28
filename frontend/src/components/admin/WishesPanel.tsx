import { useMemo } from 'react';
import { badgeInfo, type AdminWish } from '../../../../backend/shared/types';
import Avatar from '../Avatar';
import { AdminSearch } from './AdminSearch';
import { formatDate } from './formatDate';

interface WishesPanelProps {
  wishes: AdminWish[];
  search: string;
  onSearch: (value: string) => void;
  busyKey: string | null;
  confirmDeleteId: number | null;
  openSpot: (wish: AdminWish) => void;
  setHide: (wish: AdminWish) => void;
  removeWish: (wish: AdminWish) => void;
}

export function WishesPanel({
  wishes,
  search,
  onSearch,
  busyKey,
  confirmDeleteId,
  openSpot,
  setHide,
  removeWish,
}: WishesPanelProps) {
  const q = search.trim().toLowerCase();
  const filteredWishes = useMemo(
    () =>
      wishes.filter(
        (w) =>
          !q ||
          w.nickname.toLowerCase().includes(q) ||
          w.username.toLowerCase().includes(q) ||
          w.text.toLowerCase().includes(q) ||
          w.discordId.toLowerCase().includes(q),
      ),
    [wishes, q],
  );

  return (
    <section className="admin-panel">
      <AdminSearch
        search={search}
        onSearch={onSearch}
        placeholder="Поиск по нику, тексту или Discord ID…"
        shown={filteredWishes.length}
        total={wishes.length}
      />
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
  );
}

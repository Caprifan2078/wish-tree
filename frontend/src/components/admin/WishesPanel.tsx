import { useMemo } from 'react';
import { badgeInfo, SHAPE_LABELS, type AdminWish } from '../../../../backend/shared/types';
import Avatar from '../Avatar';
import { AdminSearch } from './AdminSearch';
import { AdminWishText } from './AdminWishText';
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
    <section className="admin-panel admin-wishes-panel">
      <AdminSearch
        search={search}
        onSearch={onSearch}
        placeholder="Ник, текст или Discord ID"
        shown={filteredWishes.length}
        total={wishes.length}
      />
      {filteredWishes.length === 0 ? (
        <div className="admin-empty">Ничего не найдено.</div>
      ) : (
        <div className="table-wrap">
          <table className="admin-table admin-wishes-table" role="table" aria-label="Пожелания">
            <thead role="rowgroup">
              <tr role="row">
                <th role="columnheader" scope="col" className="wish-author-column">Автор</th>
                <th role="columnheader" scope="col">Пожелание</th>
                <th role="columnheader" scope="col" className="wish-status-column">Статус</th>
                <th role="columnheader" scope="col" className="wish-date-column">Изменено</th>
                <th role="columnheader" scope="col" className="wish-actions-column">Действия</th>
              </tr>
            </thead>
            <tbody role="rowgroup">
              {filteredWishes.map((wish) => {
                const badge = badgeInfo(wish.badge);
                const ornamentLabel = badge.image ? badge.label : (SHAPE_LABELS[wish.shape] ?? wish.shape);

                return (
                  <tr key={wish.id} role="row">
                    <td role="cell" className="wish-author-cell">
                      <div className="cell-user">
                        <Avatar url={wish.avatarUrl} nickname={wish.nickname} size={34} />
                        <div>
                          <div className="cell-name">{wish.nickname}</div>
                          <div className="cell-sub">
                            @{wish.username}
                            <span className="wish-author-id">{wish.discordId}</span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td role="cell" className="wish-content-cell">
                      <AdminWishText text={wish.text} />
                      <div className="cell-sub admin-wish-meta">
                        <span
                          className="ornament-dot small"
                          style={{ background: wish.color }}
                          aria-hidden="true"
                        />
                        {badge.image && (
                          <img className="admin-badge-mini" src={badge.image} alt="" />
                        )}
                        <span>#{wish.slot} · {ornamentLabel}</span>
                      </div>
                    </td>
                    <td role="cell" className="wish-status-cell">
                      <div className="badge-row">
                        {wish.hidden ? (
                          <span className="badge badge-muted">скрыто</span>
                        ) : (
                          <span className="badge badge-ok">на ёлке</span>
                        )}
                        {wish.banned && <span className="badge badge-danger">автор забанен</span>}
                      </div>
                    </td>
                    <td role="cell" className="cell-date">{formatDate(wish.updatedAt)}</td>
                    <td role="cell" className="wish-actions-cell">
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
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

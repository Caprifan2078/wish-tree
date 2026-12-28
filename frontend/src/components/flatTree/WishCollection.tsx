import { useMemo, type CSSProperties } from 'react';
import { badgeInfo, SHAPE_LABELS, type PublicWish } from '../../../../backend/shared/types';
import { OrnamentVisual } from './OrnamentVisual';

interface WishCollectionProps {
  wishes: PublicWish[];
  selectedId: number | null;
  highlightId: number | null;
  setHighlightId: (id: number | null) => void;
  onSelect: (wish: PublicWish) => void;
  query: string;
  setQuery: (query: string) => void;
}

export function WishCollection({
  wishes,
  selectedId,
  highlightId,
  setHighlightId,
  onSelect,
  query,
  setQuery,
}: WishCollectionProps) {
  const q = query.trim().toLowerCase();
  const filtered = useMemo(
    () =>
      wishes.filter((w) => {
        if (!q) return true;
        const badge = badgeInfo(w.badge).label.toLowerCase();
        return (
          w.nickname.toLowerCase().includes(q) ||
          w.text.toLowerCase().includes(q) ||
          badge.includes(q)
        );
      }),
    [wishes, q],
  );
  const withBadge = wishes.filter((w) => w.badge !== 'none').length;

  return (
    <aside className="flat-collection" aria-label="Все игрушки">
      <div className="collection-head">
        <div className="collection-title-row">
          <div>
            <div className="collection-kicker">2D-режим · витрина</div>
            <h2 className="collection-title">Все игрушки на ёлке</h2>
          </div>
          <span className="collection-count">{wishes.length}</span>
        </div>
        <p className="collection-sub">
          Наведи на игрушку слева или карточку ниже, чтобы прочитать пожелание.
          {withBadge > 0 && ` С символом клана: ${withBadge}.`}
        </p>
        <div className="collection-search-wrap">
          <span className="collection-search-icon" aria-hidden="true">
            ⌕
          </span>
          <input
            className="collection-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск по нику, пожеланию или символу…"
            aria-label="Поиск по игрушкам"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="collection-empty">
          {wishes.length === 0
            ? 'На ёлке пока нет игрушек — стань первым, кто повесит пожелание.'
            : 'Ничего не нашлось. Попробуй другой запрос.'}
        </div>
      ) : (
        <div className="collection-list">
          {filtered.map((wish) => {
            const badge = badgeInfo(wish.badge);
            return (
              <button
                key={wish.id}
                type="button"
                className={`collection-card ${
                  selectedId === wish.id ? 'is-selected' : ''
                } ${highlightId === wish.id ? 'is-highlighted' : ''}`}
                style={{ '--c': wish.color } as CSSProperties}
                onMouseEnter={() => setHighlightId(wish.id)}
                onMouseLeave={() => setHighlightId(null)}
                onFocus={() => setHighlightId(wish.id)}
                onBlur={() => setHighlightId(null)}
                onClick={() => onSelect(wish)}
              >
                <span className="collection-visual">
                  <span className="collection-string" aria-hidden="true" />
                  <OrnamentVisual wish={wish} large />
                </span>
                <span className="collection-info">
                  <span className="collection-name">{wish.nickname}</span>
                  <span className="collection-text">{wish.text}</span>
                  <span className="collection-meta">
                    <span
                      className="ornament-dot small"
                      style={{ background: wish.color }}
                    />
                    {badge.image ? badge.label : SHAPE_LABELS[wish.shape]}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </aside>
  );
}

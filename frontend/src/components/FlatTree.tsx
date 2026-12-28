import { useMemo, useState, type CSSProperties } from 'react';
import { defaultSpotForSlot } from '../../../backend/shared/placement';
import type { PublicWish } from '../../../backend/shared/types';
import type { HoverInfo } from './scene/types';
import { FlatSnow } from './flatTree/FlatSnow';
import { FlatTreeArt } from './flatTree/FlatTreeArt';
import { OrnamentVisual } from './flatTree/OrnamentVisual';
import { WishCollection } from './flatTree/WishCollection';
import { flatOrnamentPlacement } from './flatTree/treeProfile';

interface FlatTreeProps {
  wishes: PublicWish[];
  selectedId: number | null;
  onHoverChange: (info: HoverInfo | null) => void;
  onSelect: (wish: PublicWish) => void;
}

export default function FlatTree({
  wishes,
  selectedId,
  onHoverChange,
  onSelect,
}: FlatTreeProps) {
  const [query, setQuery] = useState('');
  const [highlightId, setHighlightId] = useState<number | null>(null);

  const placements = useMemo(() => {
    const map = new Map<number, { left: number; top: number }>();
    for (const wish of wishes) {
      map.set(wish.id, flatOrnamentPlacement(wish.spot ?? defaultSpotForSlot(wish.slot)));
    }
    return map;
  }, [wishes]);

  return (
    <div className="flat-layout">
      <section className="flat-stage" aria-label="Плоская ёлка">
        <FlatSnow />
        <div className="flat-tree-wrap">
          <FlatTreeArt />

          <div className="flat-ornaments-layer">
            {wishes.map((wish) => {
              const pos = placements.get(wish.id);
              if (!pos) return null;
              const active = selectedId === wish.id || highlightId === wish.id;
              return (
                <button
                  key={wish.id}
                  type="button"
                  className={`flat-ornament ${active ? 'is-active' : ''} ${
                    wish.badge !== 'none' ? 'has-badge' : ''
                  }`}
                  style={
                    {
                      left: `${pos.left}%`,
                      top: `${pos.top}%`,
                      '--c': wish.color,
                    } as CSSProperties
                  }
                  aria-label={`${wish.nickname}: ${wish.text}`}
                  onMouseEnter={(e) =>
                    onHoverChange({ wish, x: e.clientX, y: e.clientY })
                  }
                  onMouseMove={(e) =>
                    onHoverChange({ wish, x: e.clientX, y: e.clientY })
                  }
                  onMouseLeave={() => onHoverChange(null)}
                  onFocus={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    onHoverChange({ wish, x: rect.right, y: rect.top });
                  }}
                  onBlur={() => onHoverChange(null)}
                  onClick={() => {
                    onHoverChange(null);
                    onSelect(wish);
                  }}
                >
                  <span className="flat-string" aria-hidden="true" />
                  <span className="flat-glow" aria-hidden="true" />
                  <OrnamentVisual wish={wish} />
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <WishCollection
        wishes={wishes}
        selectedId={selectedId}
        highlightId={highlightId}
        setHighlightId={setHighlightId}
        onSelect={onSelect}
        query={query}
        setQuery={setQuery}
      />
    </div>
  );
}

import { useMemo, useState, type CSSProperties } from 'react';
import {
  SHAPE_LABELS,
  badgeInfo,
  rankInfo,
  type PublicWish,
  type RankId,
  type WishSpot,
} from '../../shared/types';
import { placementForRank } from '../../shared/placement';
import type { HoverInfo } from './TreeScene';

const TIERS = [
  { apexY: 520, baseY: 918, half: 372, lobes: 9 },
  { apexY: 420, baseY: 810, half: 328, lobes: 8 },
  { apexY: 322, baseY: 698, half: 278, lobes: 7 },
  { apexY: 228, baseY: 584, half: 222, lobes: 6 },
  { apexY: 145, baseY: 468, half: 164, lobes: 5 },
  { apexY: 78, baseY: 352, half: 104, lobes: 4 },
];

const TIER_GREENS = [
  ['#0b3b2a', '#08301f'],
  ['#0f4631', '#0a3624'],
  ['#135039', '#0d3d2a'],
  ['#175a40', '#104731'],
  ['#1b6448', '#135037'],
  ['#217153', '#175a3f'],
];

function flatHalfWidth(y: number): number {
  let w = 0;
  for (const t of TIERS) {
    if (y >= t.apexY && y <= t.baseY) {
      w = Math.max(w, t.half * ((y - t.apexY) / (t.baseY - t.apexY)));
    }
  }
  return w;
}

const FLAT_ORNAMENT_TOP_Y = 160;
const FLAT_ORNAMENT_BOTTOM_Y = 845;

/** 2D placement mirroring the 3D rank hierarchy: recruits at the bottom, tsar/chieftain under the star. */
function flatOrnamentPlacement(
  rank: RankId,
  slot: number,
  rankIndex: number,
  spot: WishSpot | null = null,
): { left: number; top: number } {
  if (spot) {
    const t = Math.max(0, Math.min(1, spot.t));
    const y = FLAT_ORNAMENT_BOTTOM_Y - t * (FLAT_ORNAMENT_BOTTOM_Y - FLAT_ORNAMENT_TOP_Y);
    const x = 500 + Math.cos(spot.angle) * flatHalfWidth(y) * 0.86;
    return { left: (x / 1000) * 100, top: (y / 1100) * 100 };
  }
  const hint = placementForRank(rank, slot, rankIndex);
  const y = FLAT_ORNAMENT_BOTTOM_Y - hint.t * (FLAT_ORNAMENT_BOTTOM_Y - FLAT_ORNAMENT_TOP_Y);
  const k = Math.max(0, Math.floor(slot)) + 1;
  let x: number;
  if (hint.special) {
    x = 500 + hint.side * (26 + Math.min(3, rankIndex) * 18);
  } else {
    const sign = ((k * 0.6180339887498949) % 1) > 0.5 ? 1 : -1;
    const magnitude = 0.28 + ((k * 0.7548776662466927) % 1) * 0.5;
    x = 500 + sign * flatHalfWidth(y) * magnitude;
  }
  return { left: (x / 1000) * 100, top: (y / 1100) * 100 };
}

function tierPath(t: (typeof TIERS)[number]): string {
  const cx = 500;
  const { apexY, baseY, half, lobes } = t;
  const height = baseY - apexY;
  let d = `M ${cx} ${apexY} `;
  d += `C ${cx - half * 0.22} ${apexY + height * 0.34}, ${cx - half * 0.72} ${baseY - height * 0.25}, ${cx - half} ${baseY} `;
  const step = (half * 2) / lobes;
  for (let i = 0; i < lobes; i++) {
    const x0 = cx - half + i * step;
    const x1 = x0 + step;
    const dip = 14 + 8 * Math.abs(Math.sin(i * 1.7 + apexY));
    d += `Q ${(x0 + x1) / 2} ${baseY + dip}, ${x1} ${baseY} `;
  }
  d += `C ${cx + half * 0.72} ${baseY - height * 0.25}, ${cx + half * 0.22} ${apexY + height * 0.34}, ${cx} ${apexY} Z`;
  return d;
}

const STAR_POINTS =
  '24,3.5 29.4,16.9 43.8,17.8 32.7,27.2 36.4,41.2 24,33.4 11.6,41.2 15.3,27.2 4.2,17.8 18.6,16.9';

function OrnamentVisual({ wish, large = false }: { wish: PublicWish; large?: boolean }) {
  const badge = badgeInfo(wish.badge);
  const style = { '--c': wish.color } as CSSProperties;
  if (badge.image) {
    return (
      <span
        className={`flat-badge-visual is-${badge.kind} ${large ? 'large' : ''}`}
        style={style}
        data-badge={wish.badge}
      >
        <img src={badge.image} alt={badge.label} loading="lazy" />
      </span>
    );
  }
  if (wish.shape === 'star') {
    return (
      <svg
        className={`flat-star-visual ${large ? 'large' : ''}`}
        viewBox="0 0 48 48"
        style={{ ...style, filter: `drop-shadow(0 0 7px ${wish.color})` }}
        aria-hidden="true"
      >
        <polygon points={STAR_POINTS} fill={wish.color} stroke="rgba(255,255,255,.5)" strokeWidth="1" />
      </svg>
    );
  }
  if (wish.shape === 'crystal') {
    return (
      <span
        className={`flat-crystal-visual ${large ? 'large' : ''}`}
        style={{
          background: `linear-gradient(135deg, rgba(255,255,255,.85) 0%, ${wish.color} 42%, rgba(0,0,0,.55) 100%)`,
          boxShadow: `0 0 12px ${wish.color}, inset -3px -4px 7px rgba(0,0,0,.35)`,
        }}
        aria-hidden="true"
      />
    );
  }
  return (
    <span
      className={`flat-ball-visual ${large ? 'large' : ''}`}
      style={{
        background: `radial-gradient(circle at 34% 28%, rgba(255,255,255,.9) 0%, ${wish.color} 38%, rgba(0,0,0,.55) 100%)`,
        boxShadow: `0 0 12px ${wish.color}, inset -4px -5px 8px rgba(0,0,0,.35)`,
      }}
      aria-hidden="true"
    />
  );
}

function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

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

  const stars = useMemo(() => {
    const rnd = seeded(7311);
    return Array.from({ length: 70 }, () => ({
      x: rnd() * 1000,
      y: rnd() * 760,
      r: 0.8 + rnd() * 1.8,
      o: 0.25 + rnd() * 0.6,
    }));
  }, []);

  const flakes = useMemo(() => {
    const rnd = seeded(9091);
    return Array.from({ length: 26 }, () => ({
      left: rnd() * 100,
      delay: rnd() * 9,
      duration: 7 + rnd() * 8,
      size: 2 + rnd() * 5,
      opacity: 0.25 + rnd() * 0.5,
    }));
  }, []);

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

  const placements = useMemo(() => {
    const sorted = [...wishes].sort((a, b) => a.slot - b.slot);
    const counters = new Map<string, number>();
    const map = new Map<number, { left: number; top: number }>();
    for (const w of sorted) {
      const idx = counters.get(w.rank) ?? 0;
      map.set(w.id, flatOrnamentPlacement(w.rank, w.slot, idx, w.spot));
      counters.set(w.rank, idx + 1);
    }
    return map;
  }, [wishes]);

  const withBadge = wishes.filter((w) => w.badge !== 'none').length;

  return (
    <div className="flat-layout">
      <section className="flat-stage" aria-label="Плоская ёлка">
        <div className="flat-snow" aria-hidden="true">
          {flakes.map((f, i) => (
            <span
              key={i}
              style={{
                left: `${f.left}%`,
                width: f.size,
                height: f.size,
                opacity: f.opacity,
                animationDelay: `${-f.delay}s`,
                animationDuration: `${f.duration}s`,
              }}
            />
          ))}
        </div>

        <div className="flat-tree-wrap">
          <svg className="flat-tree-svg" viewBox="0 0 1000 1100" aria-hidden="true">
            <defs>
              <radialGradient id="ft-moon" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#cfe0ff" stopOpacity="0.75" />
                <stop offset="100%" stopColor="#cfe0ff" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="ft-trunk" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#382315" />
                <stop offset="50%" stopColor="#6a452a" />
                <stop offset="100%" stopColor="#3a2415" />
              </linearGradient>
              <linearGradient id="ft-star" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fff4c7" />
                <stop offset="55%" stopColor="#f6c453" />
                <stop offset="100%" stopColor="#d9962c" />
              </linearGradient>
              <radialGradient id="ft-snow" cx="50%" cy="35%" r="70%">
                <stop offset="0%" stopColor="#6c88b8" />
                <stop offset="70%" stopColor="#3b5584" />
                <stop offset="100%" stopColor="#1d3159" />
              </radialGradient>
              <linearGradient id="ft-garland" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#f6c453" />
                <stop offset="50%" stopColor="#fff0bf" />
                <stop offset="100%" stopColor="#e09832" />
              </linearGradient>
              <linearGradient id="ft-sheen" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#9bf0c2" stopOpacity="0.2" />
                <stop offset="48%" stopColor="#ffffff" stopOpacity="0" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0.2" />
              </linearGradient>
            </defs>

            {/* Night sky */}
            {stars.map((s, i) => (
              <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#e7f0ff" opacity={s.o} />
            ))}
            <circle cx="815" cy="150" r="95" fill="url(#ft-moon)" />
            <circle cx="815" cy="150" r="34" fill="#e9f2ff" opacity="0.92" />

            {/* Distant flat pines */}
            <g opacity="0.5" fill="#0a2433">
              <polygon points="95,980 160,800 225,980" />
              <polygon points="52,980 105,860 158,980" />
              <polygon points="790,980 860,790 930,980" />
              <polygon points="875,980 928,845 982,980" />
            </g>

            {/* Snow ground */}
            <ellipse cx="500" cy="1032" rx="520" ry="118" fill="url(#ft-snow)" />
            <ellipse cx="500" cy="1010" rx="330" ry="66" fill="#6684b5" opacity="0.35" />
            <path
              d="M 20 1006 Q 180 962 350 1002 Q 500 1040 665 998 Q 830 958 985 1004 L 1000 1100 L 0 1100 Z"
              fill="#2d4979"
              opacity="0.55"
            />

            {/* Trunk */}
            <path
              d="M 446 900 L 438 1038 Q 500 1062 562 1038 L 554 900 Z"
              fill="url(#ft-trunk)"
            />
            <path
              d="M 462 930 Q 470 985 466 1036 M 520 936 Q 524 990 532 1040"
              stroke="#2a190d"
              strokeWidth="5"
              fill="none"
              opacity="0.4"
              strokeLinecap="round"
            />

            {/* Layered foliage */}
            {TIERS.map((tier, i) => (
              <g key={i}>
                <path
                  d={tierPath(tier)}
                  fill={TIER_GREENS[i][0]}
                  stroke={TIER_GREENS[i][1]}
                  strokeWidth="7"
                  strokeLinejoin="round"
                />
                <path d={tierPath(tier)} fill="url(#ft-sheen)" opacity="0.85" />
              </g>
            ))}

            {/* Branch strokes & snow touches */}
            {TIERS.map((tier, i) => {
              const cx = 500;
              const h = tier.baseY - tier.apexY;
              const curves = [];
              for (let j = -2; j <= 2; j++) {
                const fan = j * 0.28;
                const startX = cx + fan * tier.half * 0.15;
                const startY = tier.apexY + h * 0.42;
                const endX = cx + fan * tier.half * 1.55;
                const endY = tier.baseY - 30 + Math.abs(j) * 8;
                curves.push(
                  <path
                    key={j}
                    d={`M ${startX} ${startY} Q ${(startX + endX) / 2} ${startY + h * 0.15}, ${endX} ${endY}`}
                    stroke="#57b184"
                    strokeWidth="3"
                    strokeLinecap="round"
                    fill="none"
                    opacity="0.18"
                  />,
                );
              }
              return <g key={i}>{curves}</g>;
            })}
            {TIERS.map((tier, i) => {
              const rnd = seeded(500 + i * 97);
              const blobs = [];
              for (let j = 0; j < 6; j++) {
                const side = j % 2 === 0 ? -1 : 1;
                const yy = tier.baseY - 16 - rnd() * 22;
                const xx =
                  500 + side * tier.half * (0.35 + rnd() * 0.55);
                blobs.push(
                  <ellipse
                    key={j}
                    cx={xx}
                    cy={yy}
                    rx={12 + rnd() * 16}
                    ry={4 + rnd() * 4}
                    fill="#e7f1ff"
                    opacity={0.5 + rnd() * 0.25}
                  />,
                );
              }
              return <g key={`snow-${i}`}>{blobs}</g>;
            })}

            {/* Garlands */}
            <path
              d="M 500 118 C 320 220, 690 260, 430 370 C 250 450, 760 480, 340 590 C 230 640, 770 690, 250 800 C 190 855, 790 860, 500 898"
              fill="none"
              stroke="url(#ft-garland)"
              strokeWidth="5"
              strokeDasharray="2 16"
              strokeLinecap="round"
              opacity="0.85"
            />
            <path
              d="M 500 122 C 420 195, 560 235, 640 300 C 720 365, 280 395, 220 470 C 160 545, 810 565, 790 650 C 770 735, 180 735, 220 825 C 250 885, 700 885, 760 845"
              fill="none"
              stroke="#ffd27a"
              strokeWidth="2.5"
              strokeDasharray="1 22"
              strokeLinecap="round"
              opacity="0.9"
            />

            {/* Gifts */}
            <g>
              <rect x="262" y="916" width="118" height="82" rx="10" fill="#b9313f" />
              <rect x="310" y="916" width="22" height="82" fill="#f6c453" />
              <rect x="262" y="946" width="118" height="18" fill="#f6c453" />
              <rect x="290" y="898" width="62" height="20" rx="10" fill="#f6c453" opacity="0.9" />
              <rect x="590" y="932" width="96" height="70" rx="10" fill="#1f7a5a" />
              <rect x="629" y="932" width="18" height="70" fill="#f3d9a4" />
              <rect x="590" y="956" width="96" height="15" fill="#f3d9a4" />
              <rect x="624" y="918" width="28" height="16" rx="8" fill="#f3d9a4" opacity="0.9" />
              <rect x="676" y="978" width="84" height="52" rx="9" fill="#5b4aa8" />
              <rect x="710" y="978" width="16" height="52" fill="#f6c453" />
              <rect x="676" y="996" width="84" height="12" fill="#f6c453" />
              <rect x="452" y="976" width="78" height="50" rx="9" fill="#d7a13a" />
              <rect x="482" y="976" width="16" height="50" fill="#a52d3b" />
              <rect x="452" y="992" width="78" height="12" fill="#a52d3b" />
            </g>

            {/* Star topper */}
            <g transform="translate(500 58) scale(2.15) translate(-24 -24)">
              <polygon
                points={STAR_POINTS}
                fill="url(#ft-star)"
                stroke="#fff2c4"
                strokeWidth="0.9"
                style={{ filter: 'drop-shadow(0 0 16px rgba(255,208,110,.85))' }}
              />
            </g>
          </svg>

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
                      {rankInfo(wish.rank).label} ·{' '}
                      {badge.image ? badge.label : SHAPE_LABELS[wish.shape]}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </aside>
    </div>
  );
}



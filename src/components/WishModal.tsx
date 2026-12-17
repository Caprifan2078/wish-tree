import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CLAN_BADGES,
  PALETTE,
  NICKNAME_MAX,
  SHAPES,
  SHAPE_LABELS,
  WISH_MAX,
  badgeInfo,
  type BadgeId,
  type PublicWish,
  type Shape,
  type WishSpot,
} from '../../shared/types';
import { charCount, normalizeAngle, validateWishInput } from '../../shared/wish';
import { defaultSpotForSlot } from '../../shared/placement';
import { api } from '../lib/api';

interface WishModalProps {
  myWish: PublicWish | null;
  isAdmin: boolean;
  slot?: number;
  variant?: 'main' | 'room';
  defaultNickname?: string;
  onClose: () => void;
  onSaved: (wish: PublicWish) => void;
  onDeleted: () => void;
}

const SPOT_TOP = 18;
const SPOT_BOTTOM = 208;
const SPOT_TIERS = [
  { top: 146, bottom: 208, half: 84, fill: '#14513a' },
  { top: 108, bottom: 168, half: 68, fill: '#196246' },
  { top: 74, bottom: 130, half: 52, fill: '#1f7453' },
  { top: 44, bottom: 94, half: 36, fill: '#268560' },
  { top: 18, bottom: 60, half: 22, fill: '#2f966e' },
];

function spotHalfWidth(y: number): number {
  let w = 0;
  for (const tier of SPOT_TIERS) {
    if (y >= tier.top && y <= tier.bottom) {
      w = Math.max(w, tier.half * ((y - tier.top) / (tier.bottom - tier.top)));
    }
  }
  return Math.max(w, 3);
}

function spotToPoint(spot: WishSpot): { x: number; y: number } {
  const t = Math.max(0, Math.min(1, spot.t));
  const y = SPOT_BOTTOM - t * (SPOT_BOTTOM - SPOT_TOP);
  const x = 180 + Math.cos(spot.angle) * spotHalfWidth(y) * 0.86;
  return { x, y };
}

function markerStarPoints(outer = 16, inner = 7): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push(`${(Math.cos(a) * r).toFixed(2)},${(Math.sin(a) * r).toFixed(2)}`);
  }
  return pts.join(' ');
}

export default function WishModal({
  myWish,
  isAdmin,
  slot,
  variant = 'main',
  defaultNickname,
  onClose,
  onSaved,
  onDeleted,
}: WishModalProps) {
  const isRoom = variant === 'room';
  const endpoint = isRoom ? '/api/room-wishes/me' : '/api/wishes/me';
  const [nickname, setNickname] = useState(myWish?.nickname ?? defaultNickname ?? '');
  const [text, setText] = useState(myWish?.text ?? '');
  const [color, setColor] = useState(myWish?.color ?? PALETTE[0].hex);
  const [shape, setShape] = useState<Shape>(myWish?.shape ?? 'ball');
  const [badge, setBadge] = useState<BadgeId>(myWish?.badge ?? 'none');
  const [spot, setSpot] = useState<WishSpot | null>(myWish?.spot ?? null);
  const [draggingSpot, setDraggingSpot] = useState(false);
  const draggingSpotRef = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const spotSvgRef = useRef<SVGSVGElement>(null);

  const length = useMemo(() => charCount(text.trim()), [text]);
  const over = length > WISH_MAX;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const timer = window.setTimeout(() => textareaRef.current?.focus(), 60);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.clearTimeout(timer);
    };
  }, [onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const validation = validateWishInput({ nickname, text, color, shape, badge, spot });
    if (!validation.ok) {
      setError(validation.error);
      return;
    }
    setBusy(true);
    try {
      const result = await api<{ wish: PublicWish }>(endpoint, {
        method: 'PUT',
        body: JSON.stringify(validation.value),
      });
      onSaved(result.wish);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось сохранить пожелание');
    } finally {
      setBusy(false);
    }
  };

  const moveSpotFromPointer = (clientX: number, clientY: number) => {
    const svg = spotSvgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const px = ((clientX - rect.left) / rect.width) * 360;
    const py = ((clientY - rect.top) / rect.height) * 240;
    const t = Math.max(0, Math.min(1, (SPOT_BOTTOM - py) / (SPOT_BOTTOM - SPOT_TOP)));
    const y = SPOT_BOTTOM - t * (SPOT_BOTTOM - SPOT_TOP);
    const half = spotHalfWidth(y) * 0.86;
    const f = Math.max(-1, Math.min(1, (px - 180) / half));
    // Keep the ornament on the visible front half of the tree.
    const angle = normalizeAngle(Math.PI / 2 - f * Math.PI * 0.46);
    setSpot({ t, angle });
  };

  const previewSpot = spot ?? defaultSpotForSlot(myWish?.slot ?? slot ?? 0);
  const marker = spotToPoint(previewSpot);
  const chosenBadge = badgeInfo(badge);
  const outfitLocked = badge !== 'none';

  const handleDelete = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await api(endpoint, { method: 'DELETE' });
      onDeleted();
    } catch (err) {
      setError(err instanceof Error ? err.message : isRoom ? 'Не удалось убрать поздравление' : 'Не удалось убрать игрушку');
      setBusy(false);
    }
  };

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="wish-modal" onSubmit={handleSubmit} role="dialog" aria-modal="true" aria-label="Пожелание">
        <button type="button" className="icon-btn modal-close" onClick={onClose} aria-label="Закрыть">
          ✕
        </button>
        <div className="modal-kicker">
          {isRoom ? (myWish ? 'Твоё поздравление в зале' : 'Каминный зал') : myWish ? 'Твоя игрушка на ёлке' : 'Новогоднее желание'}
        </div>
        <h2 className="modal-title">
          {isRoom
            ? myWish
              ? 'Изменить поздравление'
              : 'Оставить поздравление'
            : myWish
              ? 'Изменить пожелание'
              : 'Повесить игрушку'}
        </h2>
        <p className="modal-sub">
          {isRoom
            ? 'Ты нашёл пасхалку — оставь тёплое поздравление на домашней ёлке. Его увидят те, кто тоже заглянет в Каминный зал.'
            : 'Напиши, чего ждёшь от следующего года. Пожелание увидят все гости ёлки.'}
        </p>

        {myWish?.hidden && !isRoom && (
          <div className="form-note">
            Пожелание скрыто модератором — после изменения оно останется скрытым до решения админа.
          </div>
        )}

        <label className="field-label" htmlFor="wish-nickname">
          Никнейм
        </label>
        <input
          id="wish-nickname"
          className="wish-input"
          type="text"
          value={nickname}
          onChange={(e) => {
            setNickname(e.target.value);
            setError(null);
          }}
          placeholder="Как тебя показать на ёлке"
          maxLength={NICKNAME_MAX}
          autoComplete="nickname"
          spellCheck={false}
        />
        <div className="field-meta">
          <span className="hint">
            {isRoom ? 'Так тебя увидят гости Каминного зала' : 'Так тебя увидят гости ёлки рядом с пожеланием'}
          </span>
          <span className="counter">
            {Array.from(nickname.trim()).length} / {NICKNAME_MAX}
          </span>
        </div>

        <label className="field-label" htmlFor="wish-text">
          {isRoom ? 'Поздравление' : 'Пожелание'}
        </label>
        <textarea
          id="wish-text"
          ref={textareaRef}
          className={`wish-textarea ${over ? 'is-over' : ''}`}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setError(null);
          }}
          placeholder={
            isRoom
              ? 'Например: с Новым годом! Пусть он принесёт тепло, удачу и побольше поводов для радости…'
              : 'Например: пусть новый год принесёт больше тёплых встреч, путешествий и поводов улыбаться…'
          }
          rows={6}
          spellCheck
        />
        <div className="field-meta">
          <span className={over ? 'counter over' : 'counter'}>
            {length} / {WISH_MAX}
          </span>
          <span className="hint">До 1000 символов</span>
        </div>

        <div className={`field-label ${outfitLocked ? 'is-locked' : ''}`}>Цвет игрушки</div>
        <div
          className={`swatches ${outfitLocked ? 'is-locked' : ''}`}
          role="radiogroup"
          aria-label="Цвет игрушки"
          aria-disabled={outfitLocked}
        >
          {PALETTE.map((c) => (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={color === c.hex}
              aria-label={c.label}
              title={c.label}
              disabled={outfitLocked}
              className={`swatch ${color === c.hex ? 'selected' : ''}`}
              style={{ background: `radial-gradient(circle at 32% 28%, #ffffffcc 0%, ${c.hex} 38%, #00000055 100%)` }}
              onClick={() => setColor(c.hex)}
            />
          ))}
        </div>

        <div className={`field-label ${outfitLocked ? 'is-locked' : ''}`}>Форма</div>
        <div
          className={`shape-options ${outfitLocked ? 'is-locked' : ''}`}
          role="radiogroup"
          aria-label="Форма игрушки"
          aria-disabled={outfitLocked}
        >
          {SHAPES.map((s) => (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={shape === s}
              disabled={outfitLocked}
              className={`shape-option ${shape === s ? 'selected' : ''}`}
              onClick={() => setShape(s)}
            >
              <span className="shape-glyph" style={{ color }}>
                {s === 'ball' ? '●' : s === 'star' ? '★' : '◆'}
              </span>
              {SHAPE_LABELS[s]}
            </button>
          ))}
        </div>

        <div className="field-label">Символ клана</div>
        <div className="badge-options" role="radiogroup" aria-label="Символ клана">
          {CLAN_BADGES.map((b) => (
            <button
              key={b.id}
              type="button"
              role="radio"
              aria-checked={badge === b.id}
              aria-label={b.label}
              title={b.label}
              className={`badge-option ${badge === b.id ? 'selected' : ''} ${
                b.image ? '' : 'badge-option-none'
              }`}
              onClick={() => setBadge(b.id)}
            >
              {b.image ? (
                <img src={b.image} alt="" loading="lazy" />
              ) : (
                <span className="badge-none-glyph">✕</span>
              )}
              <span className="badge-option-label">{b.label}</span>
            </button>
          ))}
        </div>
        <div className="field-meta">
          <span className="hint">
            {outfitLocked
              ? 'У символа клана свой цвет и форма — палитра и форма недоступны.'
              : 'Цвет и форма применяются к обычной игрушке.'}
          </span>
        </div>

        <div className="field-label spot-label">
          Место на ёлке
          <span className="spot-label-hint">перетащи шарик туда, куда хочется</span>
        </div>
        <div className="spot-picker">
          <svg
            ref={spotSvgRef}
            className={`spot-svg ${draggingSpot ? 'is-dragging' : ''}`}
            viewBox="0 0 360 240"
            role="img"
            aria-label="Выбери место для игрушки на ёлке"
            onPointerDown={(e) => {
              e.preventDefault();
              try {
                e.currentTarget.setPointerCapture(e.pointerId);
              } catch {
                /* synthetic or cancelled pointer */
              }
              draggingSpotRef.current = true;
              setDraggingSpot(true);
              moveSpotFromPointer(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (!draggingSpotRef.current) return;
              moveSpotFromPointer(e.clientX, e.clientY);
            }}
            onPointerUp={(e) => {
              try {
                if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                  e.currentTarget.releasePointerCapture(e.pointerId);
                }
              } catch {
                /* pointer capture was not acquired */
              }
              draggingSpotRef.current = false;
              setDraggingSpot(false);
            }}
            onPointerCancel={() => {
              draggingSpotRef.current = false;
              setDraggingSpot(false);
            }}
          >
            <defs>
              <linearGradient id="spotBg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0b1730" />
                <stop offset="100%" stopColor="#13213f" />
              </linearGradient>
              <radialGradient id="spotGlow">
                <stop offset="0%" stopColor="#ffe3a0" stopOpacity="0.75" />
                <stop offset="100%" stopColor="#ffe3a0" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect x="0" y="0" width="360" height="240" rx="14" fill="url(#spotBg)" />
            {[
              [28, 30, 1.4],
              [330, 44, 1.1],
              [306, 190, 1.5],
              [48, 186, 1.2],
              [70, 76, 1],
              [292, 96, 1.1],
              [154, 196, 1.2],
              [210, 88, 1],
            ].map(([x, y, r], i) => (
              <circle key={i} cx={x} cy={y} r={r} fill="#dbe8ff" opacity={0.65} />
            ))}
            <ellipse cx="180" cy="216" rx="95" ry="16" fill="#060c1a" opacity="0.6" />
            <rect x="169" y="198" width="22" height="24" rx="4" fill="#5a351c" />
            <polygon points="180,8 188,42 172,42" fill="#f6c453" />
            <polygon
              points="180,8 188,42 180,42"
              fill="#fff2bd"
            />
            {SPOT_TIERS.map((tier, i) => (
              <polygon
                key={i}
                points={`180,${tier.top} ${180 - tier.half},${tier.bottom} ${180 + tier.half},${tier.bottom}`}
                fill={tier.fill}
                stroke="#0b3224"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            ))}
            {/* snow sprigs */}
            {[
              [122, 194, 5],
              [144, 172, 4],
              [228, 186, 5],
              [246, 152, 4],
              [156, 124, 3.5],
              [214, 112, 3.5],
              [164, 78, 3],
              [202, 66, 3],
              [176, 40, 2.5],
              [90, 90, 1.6],
              [66, 126, 1.4],
              [284, 76, 1.6],
              [300, 120, 1.4],
              [40, 152, 1.2],
              [326, 158, 1.2],
            ].map(([x, y, r], i) => (
              <circle key={i} cx={x} cy={y} r={r} fill="#f6c453" opacity={0.85} />
            ))}
            <g transform={`translate(${marker.x} ${marker.y})`} pointerEvents="none">
              <circle r="26" fill="url(#spotGlow)" />
              <line x1="0" y1="-27" x2="0" y2="-16" stroke="#f6c453" strokeWidth="2" />
              {chosenBadge.image ? (
                <image
                  href={chosenBadge.image}
                  x="-16"
                  y="-16"
                  width="32"
                  height="32"
                  preserveAspectRatio="xMidYMid meet"
                />
              ) : shape === 'star' ? (
                <polygon
                  points={markerStarPoints(17, 7.4)}
                  fill={color}
                  stroke="#fff3c4"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
              ) : shape === 'crystal' ? (
                <g>
                  <polygon
                    points="0,-17 11,0 0,17 -11,0"
                    fill={color}
                    stroke="#fff3c4"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <polygon points="0,-17 11,0 0,0 -11,0" fill="#ffffff" opacity="0.28" />
                </g>
              ) : (
                <g>
                  <circle r="13" fill={color} stroke="#fff3c4" strokeWidth="2.2" />
                  <ellipse cx="-4" cy="-4" rx="4" ry="2.6" fill="#ffffff" opacity="0.55" />
                </g>
              )}
            </g>
          </svg>
          <div className="spot-meta">
            <span className="spot-status">
              {spot ? 'Место выбрано — можно ещё подвинуть' : 'Перетащи игрушку в удобное место'}
            </span>
          </div>
        </div>

        {error && <div className="form-error">{error}</div>}

        <div className="modal-actions">
          {myWish && (
            <button
              type="button"
              className={`btn btn-danger-ghost ${confirmDelete ? 'confirm' : ''}`}
              onClick={handleDelete}
              disabled={busy}
            >
              {confirmDelete ? 'Точно убрать?' : isRoom ? 'Убрать из зала' : 'Убрать с ёлки'}
            </button>
          )}
          <span className="flex-spacer" />
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={busy}>
            Отмена
          </button>
          <button type="submit" className="btn btn-primary" disabled={busy || over}>
            {busy
              ? 'Сохраняю…'
              : myWish
                ? 'Сохранить'
                : isRoom
                  ? 'Оставить поздравление'
                  : 'Повесить на ёлку'}
          </button>
        </div>
      </form>
    </div>
  );
}

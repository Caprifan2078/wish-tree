import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CLAN_BADGES,
  PALETTE,
  SHAPES,
  SHAPE_LABELS,
  WISH_MAX,
  type BadgeId,
  type PublicWish,
  type Shape,
} from '../../shared/types';
import { charCount, validateWishInput } from '../../shared/wish';
import { api } from '../lib/api';

interface WishModalProps {
  myWish: PublicWish | null;
  isAdmin: boolean;
  onClose: () => void;
  onSaved: (wish: PublicWish) => void;
  onDeleted: () => void;
}

export default function WishModal({ myWish, isAdmin, onClose, onSaved, onDeleted }: WishModalProps) {
  const [text, setText] = useState(myWish?.text ?? '');
  const [color, setColor] = useState(myWish?.color ?? PALETTE[0].hex);
  const [shape, setShape] = useState<Shape>(myWish?.shape ?? 'ball');
  const [badge, setBadge] = useState<BadgeId>(myWish?.badge ?? 'none');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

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
    const validation = validateWishInput({ text, color, shape, badge });
    if (!validation.ok) {
      setError(validation.error);
      return;
    }
    setBusy(true);
    try {
      const result = await api<{ wish: PublicWish }>('/api/wishes/me', {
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

  const handleDelete = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await api('/api/wishes/me', { method: 'DELETE' });
      onDeleted();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось убрать игрушку');
      setBusy(false);
    }
  };

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="wish-modal" onSubmit={handleSubmit} role="dialog" aria-modal="true" aria-label="Пожелание">
        <button type="button" className="icon-btn modal-close" onClick={onClose} aria-label="Закрыть">
          ✕
        </button>
        <div className="modal-kicker">{myWish ? 'Твоя игрушка на ёлке' : 'Новогоднее желание'}</div>
        <h2 className="modal-title">{myWish ? 'Изменить пожелание' : 'Повесить игрушку'}</h2>
        <p className="modal-sub">
          Напиши, чего ждёшь от следующего года. Пожелание увидят все гости ёлки.
        </p>

        {myWish?.hidden && (
          <div className="form-note">
            Пожелание скрыто модератором — после изменения оно останется скрытым до решения админа.
          </div>
        )}

        <label className="field-label" htmlFor="wish-text">
          Пожелание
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
          placeholder="Например: пусть новый год принесёт больше тёплых встреч, путешествий и поводов улыбаться…"
          rows={6}
          spellCheck
        />
        <div className="field-meta">
          <span className={over ? 'counter over' : 'counter'}>
            {length} / {WISH_MAX}
          </span>
          <span className="hint">До 1000 символов</span>
        </div>

        <div className="field-label">Цвет игрушки</div>
        <div className="swatches" role="radiogroup" aria-label="Цвет игрушки">
          {PALETTE.map((c) => (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={color === c.hex}
              aria-label={c.label}
              title={c.label}
              className={`swatch ${color === c.hex ? 'selected' : ''}`}
              style={{ background: `radial-gradient(circle at 32% 28%, #ffffffcc 0%, ${c.hex} 38%, #00000055 100%)` }}
              onClick={() => setColor(c.hex)}
            />
          ))}
        </div>

        <div className="field-label">Форма</div>
        <div className="shape-options" role="radiogroup" aria-label="Форма игрушки">
          {SHAPES.map((s) => (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={shape === s}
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
            Гербы становятся 3D-шарами, маскоты — фигурными ёлочными игрушками. Цвет — для свечения.
          </span>
        </div>

        {error && <div className="form-error">{error}</div>}
        {!isAdmin && myWish && (
          <div className="field-meta">
            <span className="hint">Скрытие пожелания админом не обходится повторным сохранением.</span>
          </div>
        )}

        <div className="modal-actions">
          {myWish && (
            <button
              type="button"
              className={`btn btn-danger-ghost ${confirmDelete ? 'confirm' : ''}`}
              onClick={handleDelete}
              disabled={busy}
            >
              {confirmDelete ? 'Точно убрать?' : 'Убрать с ёлки'}
            </button>
          )}
          <span className="flex-spacer" />
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={busy}>
            Отмена
          </button>
          <button type="submit" className="btn btn-primary" disabled={busy || over}>
            {busy ? 'Сохраняю…' : myWish ? 'Сохранить' : 'Повесить на ёлку'}
          </button>
        </div>
      </form>
    </div>
  );
}

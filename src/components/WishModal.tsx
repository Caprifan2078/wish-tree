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
import { charCount, validateWishInput } from '../../shared/wish';
import { defaultSpotForSlot } from '../../shared/placement';
import { api } from '../lib/api';
import SpotPicker from './SpotPicker';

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
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const modalRef = useRef<HTMLFormElement>(null);

  const length = useMemo(() => charCount(text.trim()), [text]);
  const over = length > WISH_MAX;
  // Чат 24.12: ник тянется из Discord и неизменяем; редактировать его может только админ.
  const nicknameValue = isAdmin ? nickname : defaultNickname ?? nickname;

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key !== 'Tab') return;
      const root = modalRef.current;
      if (!root) return;
      const items = Array.from(
        root.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => !el.hasAttribute('disabled') && el.getClientRects().length > 0);
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (!root.contains(active)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      } else if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    const timer = window.setTimeout(() => textareaRef.current?.focus(), 60);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.clearTimeout(timer);
      previousFocus?.focus?.();
    };
  }, [onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const validation = validateWishInput({ nickname: nicknameValue, text, color, shape, badge, spot });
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

  const previewSpot = spot ?? defaultSpotForSlot(myWish?.slot ?? slot ?? 0);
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
      <form ref={modalRef} className="wish-modal" onSubmit={handleSubmit} role="dialog" aria-modal="true" aria-label="Пожелание">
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
          className={`wish-input ${!isAdmin ? 'is-locked' : ''}`}
          type="text"
          value={nicknameValue}
          readOnly={!isAdmin}
          onChange={(e) => {
            if (!isAdmin) return;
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
            {!isAdmin
              ? 'Ник берётся из Discord и не редактируется'
              : isRoom
                ? 'Так тебя увидят гости Каминного зала'
                : 'Так тебя увидят гости ёлки рядом с пожеланием'}
          </span>
          <span className="counter">
            {Array.from(nicknameValue.trim()).length} / {NICKNAME_MAX}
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
        <SpotPicker
          value={spot}
          preview={previewSpot}
          onChange={setSpot}
          color={color}
          shape={shape}
          badgeImage={chosenBadge.image}
        />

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

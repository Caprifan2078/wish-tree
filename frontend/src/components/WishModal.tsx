import { useMemo, useState } from 'react';
import {
  PALETTE,
  WISH_MAX,
  badgeInfo,
  type BadgeId,
  type PublicWish,
  type Shape,
  type WishSpot,
} from '../../../backend/shared/types';
import { charCount, validateWishInput } from '../../../backend/shared/wish';
import { defaultSpotForSlot } from '../../../backend/shared/placement';
import { api } from '../lib/api';
import SpotPicker from './SpotPicker';
import { ClanBadgeOptions } from './wish/ClanBadgeOptions';
import { OrnamentAppearance } from './wish/OrnamentAppearance';
import { WishFields } from './wish/WishFields';
import { useWishModalFocus } from './wish/useWishModalFocus';

const WISH_ENDPOINT = '/api/wishes/me';

interface WishModalProps {
  myWish: PublicWish | null;
  wishes: readonly PublicWish[];
  isAdmin: boolean;
  slot?: number;
  defaultNickname?: string;
  onClose: () => void;
  onSaved: (wish: PublicWish) => void;
  onDeleted: () => void;
}

export default function WishModal({
  myWish,
  wishes,
  isAdmin,
  slot,
  defaultNickname,
  onClose,
  onSaved,
  onDeleted,
}: WishModalProps) {
  const [nickname, setNickname] = useState(myWish?.nickname ?? defaultNickname ?? '');
  const [text, setText] = useState(myWish?.text ?? '');
  const [color, setColor] = useState(myWish?.color ?? PALETTE[0].hex);
  const [shape, setShape] = useState<Shape>(myWish?.shape ?? 'ball');
  const [badge, setBadge] = useState<BadgeId>(myWish?.badge ?? 'none');
  const [spot, setSpot] = useState<WishSpot | null>(myWish?.spot ?? null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const { textareaRef, modalRef } = useWishModalFocus(onClose);

  const length = useMemo(() => charCount(text.trim()), [text]);
  const over = length > WISH_MAX;
  // Чат 24.12: ник тянется из Discord и неизменяем; редактировать его может только админ.
  const nicknameValue = isAdmin ? nickname : defaultNickname ?? nickname;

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
      const result = await api<{ wish: PublicWish }>(WISH_ENDPOINT, {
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

  const previewSpot = defaultSpotForSlot(myWish?.slot ?? slot ?? 0);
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
      await api(WISH_ENDPOINT, { method: 'DELETE' });
      onDeleted();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось убрать игрушку');
      setBusy(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        onClose();
      }}
    >
      <form ref={modalRef} className="wish-modal" onSubmit={handleSubmit} role="dialog" aria-modal="true" aria-label="Пожелание">
        <button type="button" className="icon-btn modal-close" onClick={onClose} aria-label="Закрыть">
          ✕
        </button>
        <div className="modal-kicker">
          {myWish ? 'Твоя игрушка на ёлке' : 'Новогоднее желание'}
        </div>
        <h2 className="modal-title">
          {myWish ? 'Изменить пожелание' : 'Повесить игрушку'}
        </h2>
        <p className="modal-sub">
          Напиши, чего ждёшь от следующего года. Пожелание увидят все гости ёлки.
        </p>

        {myWish?.hidden && (
          <div className="form-note">
            Пожелание скрыто модератором — после изменения оно останется скрытым до решения админа.
          </div>
        )}

        <WishFields
          isAdmin={isAdmin}
          nicknameValue={nicknameValue}
          text={text}
          length={length}
          over={over}
          textareaRef={textareaRef}
          onNicknameChange={(value) => {
            setNickname(value);
            setError(null);
          }}
          onTextChange={(value) => {
            setText(value);
            setError(null);
          }}
        />
        <OrnamentAppearance
          color={color}
          shape={shape}
          outfitLocked={outfitLocked}
          setColor={setColor}
          setShape={setShape}
        />
        <ClanBadgeOptions badge={badge} setBadge={setBadge} />

        <SpotPicker
          value={spot}
          preview={previewSpot}
          wishes={wishes}
          editingId={myWish?.id}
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
              {confirmDelete ? 'Точно убрать?' : 'Убрать с ёлки'}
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
                : 'Повесить на ёлку'}
          </button>
        </div>
      </form>
    </div>
  );
}

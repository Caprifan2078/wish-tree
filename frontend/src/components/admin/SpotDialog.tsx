import { useMemo } from 'react';
import { defaultSpotForSlot } from '../../../../backend/shared/placement';
import { badgeInfo, type AdminWish, type WishSpot } from '../../../../backend/shared/types';
import SpotPicker from '../SpotPicker';

export function SpotDialog({ spotTarget, wishes, spotDraft, setSpotDraft, saving, onClose, onSave }: {
  spotTarget: AdminWish;
  wishes: readonly AdminWish[];
  spotDraft: WishSpot | null;
  setSpotDraft: (spot: WishSpot | null) => void;
  saving: boolean;
  onClose: () => void;
  onSave: () => void;
}) {
  const visibleWishes = useMemo(() => wishes.filter((wish) => !wish.hidden && !wish.banned), [wishes]);
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="wish-modal spot-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Место игрушки на ёлке"
      >
        <h2 className="modal-title">Место игрушки</h2>
        <p className="modal-sub">
          {spotTarget.nickname}: «{spotTarget.text.slice(0, 90)}
          {spotTarget.text.length > 90 ? '…' : ''}»
        </p>
        <SpotPicker
          value={spotDraft}
          preview={defaultSpotForSlot(spotTarget.slot)}
          wishes={visibleWishes}
          editingId={spotTarget.id}
          onChange={setSpotDraft}
          color={spotTarget.color}
          shape={spotTarget.shape}
          badgeImage={badgeInfo(spotTarget.badge).image ?? null}
        />
        <div className="modal-actions">
          <button
            className="btn btn-ghost btn-tiny"
            onClick={() => setSpotDraft(null)}
            disabled={spotDraft === null}
          >
            По умолчанию
          </button>
          <span className="flex-spacer" />
          <button className="btn btn-ghost" onClick={onClose}>
            Отмена
          </button>
          <button
            className="btn btn-primary"
            onClick={onSave}
            disabled={saving}
          >
            {saving ? 'Сохраняю…' : 'Сохранить место'}
          </button>
        </div>
      </div>
    </div>
  );
}

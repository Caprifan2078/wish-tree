import type { PublicWish } from '../../../../backend/shared/types';
import type { HoverInfo } from '../scene/types';

export function WishTooltip({ hover }: { hover: HoverInfo }) {
  const tipWidth = Math.min(340, window.innerWidth - 24);
  const tipLeft = Math.min(Math.max(12, hover.x + 22), window.innerWidth - tipWidth - 12);
  const tipTop = Math.min(Math.max(78, hover.y - 28), window.innerHeight - 250);
  return (
    <div
      className="wish-tip"
      style={{ left: tipLeft, top: tipTop, width: tipWidth }}
      role="tooltip"
    >
      <p className="wish-tip-text">{hover.wish.text}</p>
      <div className="wish-tip-name">{hover.wish.nickname}</div>
    </div>
  );
}

export function WishPanel({ wish, onClose, onEdit }: {
  wish: PublicWish;
  onClose: () => void;
  onEdit?: () => void;
}) {
  return (
    <aside className="wish-panel" aria-label="Пожелание">
      <button
        className="icon-btn wish-panel-close"
        onClick={onClose}
        aria-label="Закрыть"
      >
        ✕
      </button>
      <p className="wish-panel-text">{wish.text}</p>
      <div className="wish-panel-foot">
        <span className="wish-panel-name">{wish.nickname}</span>
        {onEdit && (
          <button className="btn btn-ghost btn-small" onClick={onEdit}>
            Изменить
          </button>
        )}
      </div>
    </aside>
  );
}

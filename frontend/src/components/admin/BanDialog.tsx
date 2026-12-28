import type { AdminUser } from '../../../../backend/shared/types';

export function BanDialog({ banTarget, banReason, setBanReason, onClose, onBan }: {
  banTarget: AdminUser;
  banReason: string;
  setBanReason: (value: string) => void;
  onClose: () => void;
  onBan: () => void;
}) {
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="wish-modal ban-modal" role="dialog" aria-modal="true">
        <h2 className="modal-title">Забанить {banTarget.nickname}?</h2>
        <p className="modal-sub">
          Пожелание исчезнет с ёлки, активные сессии завершатся. Пользователь сможет смотреть
          ёлку, но не сможет писать.
        </p>
        <label className="field-label" htmlFor="ban-reason">
          Причина (необязательно, видна админам)
        </label>
        <textarea
          id="ban-reason"
          className="wish-textarea"
          rows={3}
          value={banReason}
          maxLength={200}
          onChange={(e) => setBanReason(e.target.value)}
          placeholder="Спам, оскорбления, взлом…"
        />
        <div className="modal-actions">
          <span className="flex-spacer" />
          <button className="btn btn-ghost" onClick={onClose}>
            Отмена
          </button>
          <button className="btn btn-danger" onClick={onBan}>
            Забанить
          </button>
        </div>
      </div>
    </div>
  );
}

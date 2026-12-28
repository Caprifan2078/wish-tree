import { useEffect, useRef } from 'react';
import { MEETUP_PHOTO_SRC } from './Room';

export default function MeetupPhotoModal({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="modal-backdrop meetup-photo-backdrop"
      aria-labelledby="meetup-photo-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="wish-modal meetup-photo-modal">
        <header className="meetup-photo-header">
          <h2 id="meetup-photo-title">Фото со сходки</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Закрыть">
            ✕
          </button>
        </header>
        <img src={MEETUP_PHOTO_SRC} alt="Групповая фотография участников сходки" />
      </div>
    </dialog>
  );
}

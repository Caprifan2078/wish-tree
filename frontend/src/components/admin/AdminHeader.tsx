import { useState } from 'react';
import type { AdminWish } from '../../../../backend/shared/types';
import { downloadWishArchive } from '../../lib/exportHtml';
import { download3DWishArchive } from '../../lib/export3d';

export function AdminHeader({ wishes, onLogout, showToast }: {
  wishes: AdminWish[];
  onLogout: () => void;
  showToast: (message: string) => void;
}) {
  const [exporting, setExporting] = useState(false);
  const [exporting3d, setExporting3d] = useState(false);

  const handleExport3dArchive = async () => {
    if (exporting3d) return;
    setExporting3d(true);
    try {
      await download3DWishArchive();
      showToast('3D-архив скачан — один HTML-файл со всеми пожеланиями, откроется без интернета');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Не удалось собрать 3D-архив');
    } finally {
      setExporting3d(false);
    }
  };

  const handleExportArchive = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      await downloadWishArchive(wishes);
      showToast('Архив с 2D-ёлкой скачан — файл открывается без интернета');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Не удалось собрать архив');
    } finally {
      setExporting(false);
    }
  };

  return (
    <header className="admin-header">
      <div>
        <a className="btn admin-back-button" href="/">
          <span aria-hidden="true">←</span>
          На ёлку
        </a>
        <h1 className="admin-title">Админ-панель</h1>
        <p className="admin-subtitle">Управление пожеланиями, пользователями и порядком на ёлке</p>
      </div>
      <div className="admin-header-actions">
        <button
          className="btn btn-primary btn-small"
          onClick={() => void handleExportArchive()}
          disabled={exporting}
          title="Скачать один HTML-файл с 2D-ёлкой и всеми пожеланиями — откроется офлайн"
        >
          {exporting ? 'Собираю архив…' : '⬇ Скачать 2D-ёлку (HTML)'}
        </button>
        <button
          className="btn btn-primary btn-small"
          onClick={() => void handleExport3dArchive()}
          disabled={exporting3d}
          title="Скачать один HTML-файл с 3D-ёлкой и всеми пожеланиями — откроется офлайн"
        >
          {exporting3d ? 'Собираю 3D-архив…' : '⬇ Скачать 3D-ёлку (HTML)'}
        </button>
        <button className="btn btn-ghost btn-small" onClick={onLogout}>
          Выйти
        </button>
      </div>
    </header>
  );
}

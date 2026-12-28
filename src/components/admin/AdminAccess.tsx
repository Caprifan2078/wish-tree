export type AdminAuthState = 'loading' | 'ok' | 'denied' | 'error';

export function AdminAccess({ authState, loadError, deniedStatus, devMode, onRetry }: {
  authState: AdminAuthState;
  loadError: string | null;
  deniedStatus: number;
  devMode: boolean;
  onRetry: () => void;
}) {
  if (authState === 'loading') {
    return (
      <div className="admin-page">
        <div className="admin-center">
          <div className="loader-title">Админ-панель</div>
          <div className="loader-sub">Проверяем доступ…</div>
        </div>
      </div>
    );
  }

  if (authState === 'error') {
    return (
      <div className="admin-page">
        <div className="admin-center">
          <div className="loader-title">Не удалось загрузить</div>
          <div className="loader-sub">{loadError}</div>
          <div className="admin-center-actions">
            <button className="btn btn-primary" onClick={onRetry}>
              Повторить
            </button>
            <a className="btn btn-ghost" href="/">
              На ёлку
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-center">
        <a className="back-link" href="/">
          ← На ёлку
        </a>
        <div className="loader-title">Админ-панель</div>
        <div className="loader-sub">
          {deniedStatus === 403
            ? 'Этот аккаунт не является администратором. Войди под аккаунтом администратора.'
            : 'Чтобы управлять ёлкой, войди как администратор.'}
        </div>
        <div className="admin-center-actions">
          <a className="btn btn-primary" href="/api/auth/login?next=%2Fadmin">
            Войти через Discord
          </a>
          {devMode && (
            <>
              <a className="btn btn-ghost" href="/api/auth/dev?as=admin&next=/admin">
                Демо-вход: админ
              </a>
              <a className="btn btn-ghost" href="/api/auth/dev?as=user&next=/admin">
                Демо-вход: гость
              </a>
            </>
          )}
        </div>
        <p className="admin-note">
          Доступ к админке даёт любая роль Discord из списка <code>ADMIN_ROLE_IDS</code>.
        </p>
      </div>
    </div>
  );
}

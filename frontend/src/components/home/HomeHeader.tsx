import type { Bootstrap } from '../../../../backend/shared/types';
import Avatar from '../Avatar';
import { BrandMark } from './BrandMark';

export function HomeHeader({ user, devMode, loginEnabled, offlineArchive, busyLogout, onLogout }: Pick<Bootstrap, 'user' | 'devMode' | 'loginEnabled'> & {
  offlineArchive: boolean;
  busyLogout: boolean;
  onLogout: () => void;
}) {
  return (
    <header className="topbar">
      <div className="brand">
        <BrandMark />
        <div>
          <h1 className="brand-title">Ёлка желаний</h1>
          <div className="brand-sub">Новогодние пожелания · 2027</div>
        </div>
      </div>

      <div className="auth-area">
        {offlineArchive ? (
          <span className="brand-sub">офлайн-архив</span>
        ) : user ? (
          <div className={`user-chip ${user.banned ? 'is-banned' : ''}`}>
            <Avatar url={user.avatarUrl} nickname={user.nickname} size={34} />
            <span className="user-name">{user.nickname}</span>
            {user.isAdmin && (
              <a className="admin-link" href="/admin">
                Админка
              </a>
            )}
            <button
              className="btn btn-ghost btn-tiny"
              onClick={() => void onLogout()}
              disabled={busyLogout}
            >
              Выйти
            </button>
          </div>
        ) : devMode ? (
          <div className="dev-login">
            <span className="dev-badge">демо-вход</span>
            <a className="btn btn-ghost btn-tiny" href="/api/auth/dev?as=user">
              Гость
            </a>
            <a className="btn btn-ghost btn-tiny" href="/api/auth/dev?as=admin&next=/admin">
              Админ
            </a>
          </div>
        ) : loginEnabled ? (
          <a className="btn btn-ghost btn-small" href="/api/auth/login">
            Войти через Discord
          </a>
        ) : null}
      </div>
    </header>
  );
}

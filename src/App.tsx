import { useCallback, useEffect, useMemo, useState } from 'react';
import { type Bootstrap, type PublicWish } from '../shared/types';
import Avatar from './components/Avatar';
import TreeScene, { type HoverInfo } from './components/TreeScene';
import WishModal from './components/WishModal';
import { isOfflineArchive } from './lib/export3d';
import NewYearCountdown from './components/NewYearCountdown';
import AdminPage from './components/AdminPage';
import { api } from './lib/api';
import { useMobileUi } from './lib/device';

const AUTH_MESSAGES: Record<string, string> = {
  ok: 'Добро пожаловать! Теперь можно повесить игрушку на ёлку.',
  denied: 'Для входа нужно быть участником Discord-сервера и иметь разрешённую роль, если она требуется.',
  error: 'Не удалось войти через Discord. Попробуй ещё раз или напиши администратору.',
  unconfigured: 'Вход через Discord ещё не подключён: администратору нужно добавить ключи Discord в настройки сайта.',
  banned: 'Твой аккаунт заблокирован администратором.',
};

function loginHref(next?: string): string {
  return next ? `/api/auth/login?next=${encodeURIComponent(next)}` : '/api/auth/login';
}

function BrandMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <linearGradient id="treeGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#44c28b" />
          <stop offset="100%" stopColor="#0e5a3c" />
        </linearGradient>
      </defs>
      <path d="M24 6l8.5 12h-5.2l7.2 11h-5.7l8.2 12.5H11L19.2 29h-5.7l7.2-11h-5.2L24 6z" fill="url(#treeGrad)" />
      <rect x="21.2" y="41" width="5.6" height="4.4" rx="1" fill="#7a4a24" />
      <circle cx="24" cy="5.5" r="3.2" fill="#ffe08a" />
      <circle cx="18.5" cy="25" r="1.5" fill="#ff6b6b" />
      <circle cx="29" cy="33" r="1.5" fill="#7fd8ff" />
      <circle cx="22" cy="38" r="1.3" fill="#f6c453" />
    </svg>
  );
}

function HomePage() {
  const [data, setData] = useState<Bootstrap | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [hover, setHover] = useState<HoverInfo | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [sceneReady, setSceneReady] = useState(false);
  const [scene, setScene] = useState<'square' | 'room' | 'bar'>('square');
  const [snow, setSnow] = useState(true);
  const [autoRotate, setAutoRotate] = useState(true);
  const [eggNotice, setEggNotice] = useState(false);
  const [busyLogout, setBusyLogout] = useState(false);
  const mobile = useMobileUi();
  const [touchHint, setTouchHint] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const state = await api<Bootstrap>('/api/bootstrap', { cache: 'no-store' });
      setData(state);
      setLoadError(null);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Не удалось загрузить ёлку');
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const auth = params.get('auth');
    if (auth && auth !== 'ok') {
      setToast(AUTH_MESSAGES[auth] ?? AUTH_MESSAGES.error);
    } else if (auth === 'ok') {
      setToast(AUTH_MESSAGES.ok);
    }
    if (auth) {
      params.delete('auth');
      const query = params.toString();
      window.history.replaceState(null, '', window.location.pathname + (query ? `?${query}` : ''));
    }
    void refresh();
  }, [refresh]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 6500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Safety net: never leave the "decorating the tree" loader covering the scene forever.
  useEffect(() => {
    if (sceneReady) return;
    const timer = window.setTimeout(() => setSceneReady(true), 18000);
    return () => window.clearTimeout(timer);
  }, [sceneReady]);

  const roomWishes = useMemo(() => data?.roomWishes ?? [], [data]);
  const activeWishes =
    scene === 'bar' ? [] : scene === 'room' ? roomWishes : (data?.wishes ?? []);
  const activeMyWish = scene === 'bar' ? null : scene === 'room' ? (data?.myRoomWish ?? null) : (data?.myWish ?? null);

  const selectedWish = useMemo(
    () => activeWishes.find((w) => w.id === selectedId) ?? null,
    [activeWishes, selectedId],
  );

  useEffect(() => {
    if (selectedId !== null && data && !activeWishes.some((w) => w.id === selectedId)) {
      setSelectedId(null);
    }
  }, [data, activeWishes, selectedId]);

  const handleSaved = useCallback(
    async (wish: PublicWish) => {
      setModalOpen(false);
      await refresh();
      setSelectedId(wish.id);
      setToast(
        scene === 'room'
          ? '✨ Поздравление оставлено на домашней ёлке!'
          : '✨ Игрушка повешена на ёлку! Пусть желание сбудется.',
      );
    },
    [refresh, scene],
  );

  const handleDeleted = useCallback(async () => {
    setModalOpen(false);
    setSelectedId(null);
    await refresh();
    setToast(scene === 'room' ? 'Поздравление убрано из зала.' : 'Игрушка убрана с ёлки.');
  }, [refresh, scene]);

  const handleLogout = async () => {
    setBusyLogout(true);
    try {
      await api('/api/auth/logout', { method: 'POST' });
      setData((state) => state && { ...state, user: null, myWish: null, myRoomWish: null });
      setSelectedId(null);
      setModalOpen(false);
      await refresh();
      setToast('Ты вышел(ла) из аккаунта.');
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Не удалось выйти');
    } finally {
      setBusyLogout(false);
    }
  };

  const handleTreeReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  useEffect(() => {
    if (!eggNotice) return;
    const timer = window.setTimeout(() => setEggNotice(false), 9000);
    return () => window.clearTimeout(timer);
  }, [eggNotice]);

  useEffect(() => {
    if (!mobile || !touchHint || !sceneReady) return;
    const timer = window.setTimeout(() => setTouchHint(false), 9000);
    return () => window.clearTimeout(timer);
  }, [mobile, touchHint, sceneReady]);

  const handleEnterRoom = useCallback(() => {
    setScene('room');
    setSelectedId(null);
    setHover(null);
    setEggNotice(true);
    setTouchHint(false);
    setModalOpen(false);
  }, []);

  const handleLeaveRoom = useCallback(() => {
    setScene('square');
    setSelectedId(null);
    setHover(null);
    setEggNotice(false);
  }, []);

  const handleEnterBar = useCallback(() => {
    setScene('bar');
    setSelectedId(null);
    setHover(null);
    setEggNotice(true);
    setTouchHint(false);
    setModalOpen(false);
  }, []);

  const handleLeaveBar = useCallback(() => {
    setScene('square');
    setSelectedId(null);
    setHover(null);
    setEggNotice(false);
  }, []);

  const handleKaban = useCallback(() => {
    setEggNotice(false);
    setToast('🐗 Кабан-имба выдал аккорд на гармошке!');
  }, []);

  const handleManualRotate = useCallback(() => {
    setAutoRotate(false);
    setTouchHint(false);
  }, []);

  const handleSelectWish = useCallback((wish: PublicWish) => {
    setSelectedId(wish.id);
    setHover(null);
    setTouchHint(false);
  }, []);

  const handleClearSelection = useCallback(() => {
    setSelectedId(null);
  }, []);

  if (!data) {
    return (
      <div className="home loading-screen">
        <div className="loader">
          <BrandMark />
          <div className="loader-title">Ёлка желаний</div>
          <div className="loader-sub">{loadError ?? 'Зажигаем огоньки…'}</div>
          {loadError && (
            <button className="btn btn-primary" onClick={() => void refresh()}>
              Попробовать снова
            </button>
          )}
        </div>
      </div>
    );
  }

  const { user, settings, devMode, loginEnabled, myWish } = data;
  const canWrite = Boolean(user && !user.banned && (settings.submissionsOpen || user.isAdmin));
  const tipWidth = Math.min(340, window.innerWidth - 24);
  const tipLeft = hover
    ? Math.min(Math.max(12, hover.x + 22), window.innerWidth - tipWidth - 12)
    : 0;
  const tipTop = hover
    ? Math.min(Math.max(78, hover.y - 28), window.innerHeight - 250)
    : 0;

  let ctaLabel: string;
  let ctaDisabled = false;
  if (!user) {
    if (devMode) {
      ctaLabel = scene === 'room' ? 'Войти и оставить поздравление' : 'Войти и повесить игрушку';
    } else if (loginEnabled) {
      ctaLabel = 'Войти через Discord';
    } else {
      ctaLabel = 'Вход через Discord недоступен';
      ctaDisabled = true;
    }
  } else if (user.banned) {
    ctaLabel = 'Аккаунт заблокирован';
    ctaDisabled = true;
  } else if (!settings.submissionsOpen && !user.isAdmin) {
    ctaLabel = 'Приём пожеланий закрыт';
    ctaDisabled = true;
  } else if (scene === 'room') {
    ctaLabel = activeMyWish ? 'Изменить поздравление' : 'Оставить поздравление';
  } else {
    ctaLabel = myWish ? 'Изменить моё пожелание' : 'Повесить игрушку';
  }

  const handleCta = () => {
    if (!user) {
      if (devMode || loginEnabled) {
        window.location.href = devMode ? '/api/auth/dev?as=user' : loginHref();
      }
      return;
    }
    if (canWrite) setModalOpen(true);
  };

  const suggestedSlot = activeWishes.reduce((max, w) => Math.max(max, w.slot), -1) + 1;

  const offlineArchive = isOfflineArchive();

  return (
    <div className="home mode-3d">
      <div className={`scene-loader ${sceneReady ? 'is-hidden' : ''}`} aria-hidden={sceneReady}>
        <div className="scene-loader-inner">
          <span className="scene-loader-star">✦</span>
          <span className="scene-loader-text">Наряжаем ёлку…</span>
          <span className="scene-loader-sub">зажигаем гирлянды и вешаем игрушки</span>
        </div>
      </div>
      <div
        className={`scene-wrap ${hover ? 'is-hovering' : ''} scene-${scene}`}
        onPointerDown={() => {
          if (touchHint) setTouchHint(false);
        }}
      >
        <TreeScene
          wishes={activeWishes}
          scene={scene}
          snow={snow}
          autoRotate={autoRotate && !modalOpen}
          selectedId={selectedId}
          onHoverChange={setHover}
          onSelect={handleSelectWish}
          onClearSelection={handleClearSelection}
          onReady={handleTreeReady}
          onEnterRoom={handleEnterRoom}
          onEnterBar={handleEnterBar}
          onKaban={handleKaban}
          onManualRotate={handleManualRotate}
        />
      </div>
      <div className="vignette" aria-hidden="true" />

      <header className="topbar">
        <div className="brand">
          <BrandMark />
          <div>
            <div className="brand-title">Ёлка желаний</div>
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
                onClick={() => void handleLogout()}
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
            <a className="btn btn-ghost btn-small" href={loginHref()}>
              Войти через Discord
            </a>
          ) : null}
        </div>
      </header>

      <NewYearCountdown />

      {(settings.announcement || (scene === 'square' && data.wishes.length === 0)) && (
        <div className="top-notices">
          {settings.announcement && (
            <div className="announcement" role="status">
              <span className="announcement-star">✦</span>
              {settings.announcement}
            </div>
          )}
          {scene === 'square' && data.wishes.length === 0 && (
            <div className="empty-hint">
              <span>На ёлке пока ни одной игрушки — стань первым!</span>
            </div>
          )}
        </div>
      )}

      {mobile && touchHint && scene === 'square' && !selectedWish && !modalOpen && (
        <div className="touch-hint" role="status">
          Проведи по ёлке — вращать · двумя пальцами — масштаб
        </div>
      )}

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}

      {scene !== 'bar' && (
        <div className="controls">
          {scene === 'square' && (
            <button
              type="button"
              className={`chip ${snow ? 'active' : ''}`}
              aria-pressed={snow}
              onClick={() => setSnow((v) => !v)}
            >
              <span className="chip-icon">❄</span> Снег
            </button>
          )}
          <button
            type="button"
            className={`chip ${autoRotate ? 'active' : ''}`}
            aria-pressed={autoRotate}
            onClick={() => setAutoRotate((v) => !v)}
          >
            <span className="chip-icon">⟳</span> Вращение
          </button>
        </div>
      )}

      <div className="cta-dock">
        {!offlineArchive && scene !== 'bar' && (
          <button className="btn btn-primary btn-cta" onClick={handleCta} disabled={ctaDisabled}>
            {ctaLabel}
          </button>
        )}
        {scene === 'square' && data.wishes.length > 0 && (
          <div className="wish-counter">
            {data.stats.wishes} {pluralWishes(data.stats.wishes)} на ёлке
            {user && myWish && !myWish.hidden ? ' · твоя игрушка уже там' : ''}
          </div>
        )}
        {scene === 'room' && (
          <div className="wish-counter">
            В Каминном зале: {roomWishes.length}{' '}
            {pluralCongrats(roomWishes.length)}
            {user && activeMyWish ? ' · твоё поздравление уже там' : ''}
          </div>
        )}
      </div>

      {scene !== 'square' && (
        <>
          {eggNotice && (
            <div className="easter-banner" role="status">
              <span className="easter-banner-title">🎉 Пасхалка!</span>
              <span>
                {scene === 'bar'
                  ? 'Ты нашёл паб «Garlic Kings» на площади. Кликни по Кабану-имбе — он сыграет на гармошке!'
                  : 'Ты нашёл Каминный зал — оставь здесь ещё одно поздравление на домашней ёлке.'}
              </span>
            </div>
          )}
          <button
            type="button"
            className="btn btn-primary room-exit"
            onClick={scene === 'bar' ? handleLeaveBar : handleLeaveRoom}
          >
            ← На площадь
          </button>
        </>
      )}

      {hover && !selectedWish && !modalOpen && (
        <div
          className="wish-tip"
          style={{ left: tipLeft, top: tipTop, width: tipWidth }}
          role="tooltip"
        >
          <p className="wish-tip-text">{hover.wish.text}</p>
          <div className="wish-tip-name">{hover.wish.nickname}</div>
        </div>
      )}

      {selectedWish && !modalOpen && (
        <aside className="wish-panel" aria-label="Пожелание">
          <button
            className="icon-btn wish-panel-close"
            onClick={() => setSelectedId(null)}
            aria-label="Закрыть"
          >
            ✕
          </button>
          <p className="wish-panel-text">{selectedWish.text}</p>
          <div className="wish-panel-foot">
            <span className="wish-panel-name">{selectedWish.nickname}</span>
            {canWrite && activeMyWish?.id === selectedWish.id && (
              <button className="btn btn-ghost btn-small" onClick={() => setModalOpen(true)}>
                Изменить
              </button>
            )}
          </div>
        </aside>
      )}

      {modalOpen && user && canWrite && scene !== 'bar' && (
        <WishModal
          myWish={activeMyWish}
          isAdmin={user.isAdmin}
          slot={activeMyWish?.slot ?? suggestedSlot}
          variant={scene === 'room' ? 'room' : 'main'}
          defaultNickname={user.nickname}
          onClose={() => setModalOpen(false)}
          onSaved={(wish) => void handleSaved(wish)}
          onDeleted={() => void handleDeleted()}
        />
      )}
    </div>
  );
}

function pluralWishes(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return 'пожелание';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'пожелания';
  return 'пожеланий';
}

function pluralCongrats(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return 'поздравление';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'поздравления';
  return 'поздравлений';
}

export default function App() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (path === '/admin' || path.startsWith('/admin/')) {
    return <AdminPage />;
  }
  return <HomePage />;
}

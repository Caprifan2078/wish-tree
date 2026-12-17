import { useCallback, useEffect, useMemo, useState } from 'react';
import { badgeInfo, rankInfo, type Bootstrap, type PublicWish } from '../shared/types';
import Avatar from './components/Avatar';
import TreeScene, { type HoverInfo } from './components/TreeScene';
import FlatTree from './components/FlatTree';
import WishModal from './components/WishModal';
import AdminPage from './components/AdminPage';
import { api } from './lib/api';

const AUTH_MESSAGES: Record<string, string> = {
  ok: 'Добро пожаловать! Теперь можно повесить игрушку на ёлку.',
  denied: 'На твоём Discord-аккаунте нет нужной роли на сервере — смотреть можно, а вешать игрушку нельзя.',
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
  const [snow, setSnow] = useState(true);
  const [autoRotate, setAutoRotate] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [sceneReady, setSceneReady] = useState(false);
  const [transitionTick, setTransitionTick] = useState(0);
  const [cameraFocus, setCameraFocus] = useState<'tree' | 'character'>('tree');
  const [cameraFocusTick, setCameraFocusTick] = useState(0);
  const [busyLogout, setBusyLogout] = useState(false);
  const [mode, setMode] = useState<'3d' | '2d'>(() => {
    try {
      return window.localStorage.getItem('wish-tree-mode') === '2d' ? '2d' : '3d';
    } catch {
      return '3d';
    }
  });
  const [background, setBackground] = useState<'house' | 'square'>(() => {
    try {
      return window.localStorage.getItem('wish-tree-bg') === 'square' ? 'square' : 'house';
    } catch {
      return 'house';
    }
  });

  const switchMode = useCallback(
    (next: '3d' | '2d') => {
      if (next === mode) return;
      setMode(next);
      setSelectedId(null);
      setHover(null);
      setSceneReady(false);
      setCameraFocus('tree');
      setTransitionTick((t) => t + 1);
      try {
        window.localStorage.setItem('wish-tree-mode', next);
      } catch {
        /* localStorage may be unavailable */
      }
    },
    [mode],
  );

  const switchBackground = useCallback(
    (next: 'house' | 'square') => {
      if (next === background) return;
      setBackground(next);
      setSelectedId(null);
      setHover(null);
      setSceneReady(false);
      setCameraFocus('tree');
      setTransitionTick((t) => t + 1);
      try {
        window.localStorage.setItem('wish-tree-bg', next);
      } catch {
        /* localStorage may be unavailable */
      }
    },
    [background],
  );

  const refresh = useCallback(async () => {
    try {
      const state = await api<Bootstrap>('/api/bootstrap');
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
    if (mode !== '3d' || sceneReady) return;
    const timer = window.setTimeout(() => setSceneReady(true), 18000);
    return () => window.clearTimeout(timer);
  }, [mode, sceneReady, transitionTick]);

  const selectedWish = useMemo(
    () => data?.wishes.find((w) => w.id === selectedId) ?? null,
    [data, selectedId],
  );

  useEffect(() => {
    if (selectedId !== null && data && !data.wishes.some((w) => w.id === selectedId)) {
      setSelectedId(null);
    }
  }, [data, selectedId]);

  const handleSaved = useCallback(
    async (wish: PublicWish) => {
      setModalOpen(false);
      await refresh();
      setSelectedId(wish.id);
      setToast('✨ Игрушка повешена на ёлку! Пусть желание сбудется.');
    },
    [refresh],
  );

  const handleDeleted = useCallback(async () => {
    setModalOpen(false);
    setSelectedId(null);
    await refresh();
    setToast('Игрушка убрана с ёлки.');
  }, [refresh]);

  const handleLogout = async () => {
    setBusyLogout(true);
    try {
      await api('/api/auth/logout', { method: 'POST' });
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

  const focusCamera = useCallback((next: 'tree' | 'character') => {
    setSelectedId(null);
    setHover(null);
    setCameraFocus(next);
    setCameraFocusTick((t) => t + 1);
  }, []);

  const handleSelectWish = useCallback((wish: PublicWish) => {
    setSelectedId(wish.id);
    setHover(null);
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

  const { user, settings, devMode, myWish } = data;
  const canWrite =
    !!user && !user.banned && (settings.submissionsOpen || user.isAdmin);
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
    ctaLabel = devMode ? 'Войти и повесить игрушку' : 'Войти через Discord';
  } else if (user.banned) {
    ctaLabel = 'Аккаунт заблокирован';
    ctaDisabled = true;
  } else if (!settings.submissionsOpen && !user.isAdmin) {
    ctaLabel = 'Приём пожеланий закрыт';
    ctaDisabled = true;
  } else {
    ctaLabel = myWish ? 'Изменить моё пожелание' : 'Повесить игрушку';
  }

  const handleCta = () => {
    if (!user) {
      window.location.href = devMode ? '/api/auth/dev?as=user' : loginHref();
      return;
    }
    if (!canWrite) return;
    setModalOpen(true);
  };

  const selectedBadge = selectedWish ? badgeInfo(selectedWish.badge) : null;

  return (
    <div className={`home mode-${mode}`}>
      <div
        className={`scene-loader ${sceneReady || mode !== '3d' ? 'is-hidden' : ''}`}
        aria-hidden={sceneReady || mode !== '3d'}
      >
        <div className="scene-loader-inner">
          <span className="scene-loader-star">✦</span>
          <span className="scene-loader-text">Наряжаем ёлку…</span>
          <span className="scene-loader-sub">зажигаем гирлянды и вешаем игрушки</span>
        </div>
      </div>
      {transitionTick > 0 && <div key={transitionTick} className="scene-transition" aria-hidden="true" />}
      {mode === '3d' ? (
        <>
          <div className={`scene-wrap ${hover ? 'is-hovering' : ''}`}>
            <TreeScene
              wishes={data.wishes}
              snow={snow}
              autoRotate={autoRotate && !selectedWish && !modalOpen}
              scene={background}
              selectedId={selectedId}
              onHoverChange={setHover}
              onSelect={handleSelectWish}
              onClearSelection={handleClearSelection}
              onReady={handleTreeReady}
              onManualRotate={() => setAutoRotate(false)}
              cameraFocus={cameraFocus}
              cameraFocusTick={cameraFocusTick}
            />
          </div>
          <div className="vignette" aria-hidden="true" />
        </>
      ) : (
        <FlatTree
          wishes={data.wishes}
          selectedId={selectedId}
          onHoverChange={setHover}
          onSelect={handleSelectWish}
        />
      )}

      <header className="topbar">
        <div className="brand">
          <BrandMark />
          <div>
            <div className="brand-title">Ёлка желаний</div>
            <div className="brand-sub">Новогодние пожелания · 2027</div>
          </div>
        </div>

        <div className="auth-area">
          {user ? (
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
          ) : (
            <a className="btn btn-ghost btn-small" href={loginHref()}>
              Войти через Discord
            </a>
          )}
        </div>
      </header>

      <div className="view-switch" role="tablist" aria-label="Формат ёлки">
        <button
          type="button"
          role="tab"
          aria-selected={mode === '3d'}
          className={`view-switch-btn ${mode === '3d' ? 'active' : ''}`}
          onClick={() => switchMode('3d')}
        >
          <span className="vs-orb" aria-hidden="true" />
          3D ёлка
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === '2d'}
          className={`view-switch-btn ${mode === '2d' ? 'active' : ''}`}
          onClick={() => switchMode('2d')}
        >
          <span className="vs-flat" aria-hidden="true" />
          2D ёлка
        </button>
      </div>

      {mode === '3d' && (
        <div className="bg-switch" role="tablist" aria-label="Фон 3D-сцены">
          <button
            type="button"
            role="tab"
            aria-selected={background === 'house'}
            className={`bg-switch-btn ${background === 'house' ? 'active' : ''}`}
            onClick={() => switchBackground('house')}
          >
            <span className="bg-swatch bg-swatch-house" aria-hidden="true" />
            Каминный зал
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={background === 'square'}
            className={`bg-switch-btn ${background === 'square' ? 'active' : ''}`}
            onClick={() => switchBackground('square')}
          >
            <span className="bg-swatch bg-swatch-square" aria-hidden="true" />
            Средневековая площадь
          </button>
        </div>
      )}

      {settings.announcement && (
        <div className="announcement" role="status">
          <span className="announcement-star">✦</span>
          {settings.announcement}
        </div>
      )}

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}

      {mode === '3d' && (
        <>
          <div className="hint-bar">
            Тяни ёлку — вращается ёлка · тяни фон — вращается камера · колесо — зум · ПКМ — сдвиг камеры
          </div>
          <div className="camera-presets" role="group" aria-label="Камера">
            <button
              type="button"
              className={`chip ${cameraFocus === 'tree' ? 'active' : ''}`}
              onClick={() => focusCamera('tree')}
              title="Вернуть камеру к ёлке"
            >
              <span className="chip-icon">🎄</span> К ёлке
            </button>
            <button
              type="button"
              className={`chip ${cameraFocus === 'character' ? 'active' : ''}`}
              onClick={() => focusCamera('character')}
              title={background === 'house' ? 'Приблизить Деда Мороза' : 'Приблизить царя'}
            >
              <span className="chip-icon">{background === 'house' ? '🎅' : '👑'}</span>{' '}
              {background === 'house' ? 'К Деду Морозу' : 'К царю'}
            </button>
          </div>
          <div className="controls">
            <button
              className={`chip ${snow ? 'active' : ''}`}
              aria-pressed={snow}
              onClick={() => setSnow((v) => !v)}
            >
              <span className="chip-icon">❄</span> Снег
            </button>
            <button
              className={`chip ${autoRotate ? 'active' : ''}`}
              aria-pressed={autoRotate}
              onClick={() => setAutoRotate((v) => !v)}
            >
              <span className="chip-icon">⟳</span> Вращение
            </button>
          </div>
        </>
      )}

      <div className="cta-dock">
        <button className="btn btn-primary btn-cta" onClick={handleCta} disabled={ctaDisabled}>
          {ctaLabel}
        </button>
        {data.wishes.length > 0 && (
          <div className="wish-counter">
            {data.stats.wishes} {pluralWishes(data.stats.wishes)} на ёлке
            {user && myWish && !myWish.hidden ? ' · твоя игрушка уже там' : ''}
          </div>
        )}
      </div>

      {hover && !selectedWish && !modalOpen && (
        <div
          className="wish-tip"
          style={{ left: tipLeft, top: tipTop, width: tipWidth }}
          role="tooltip"
        >
          <div className="wish-tip-head">
            <Avatar url={hover.wish.avatarUrl} nickname={hover.wish.nickname} size={36} />
            <div className="wish-tip-names">
              <div className="wish-tip-name">{hover.wish.nickname}</div>
              <div className="wish-tip-meta">
                {rankInfo(hover.wish.rank).label}
                {badgeInfo(hover.wish.badge).image
                  ? ` · ${badgeInfo(hover.wish.badge).label}`
                  : ''}
              </div>
            </div>
            {badgeInfo(hover.wish.badge).image ? (
              <img
                className="tip-badge"
                src={badgeInfo(hover.wish.badge).image!}
                alt={badgeInfo(hover.wish.badge).label}
              />
            ) : (
              <span className="ornament-dot" style={{ background: hover.wish.color }} />
            )}
          </div>
          <p className="wish-tip-text">{hover.wish.text}</p>
          <div className="wish-tip-tail">нажми, чтобы открыть полностью</div>
        </div>
      )}

      {mode === '3d' && selectedWish && !modalOpen && (
        <aside className="wish-panel" aria-label="Пожелание">
          <button
            className="icon-btn wish-panel-close"
            onClick={() => setSelectedId(null)}
            aria-label="Закрыть"
          >
            ✕
          </button>
          <div className="wish-panel-head">
            <Avatar url={selectedWish.avatarUrl} nickname={selectedWish.nickname} size={52} />
            <div>
              <div className="wish-panel-name">{selectedWish.nickname}</div>
              <div className="wish-panel-meta">
                <span
                  className="ornament-dot small"
                  style={{ background: selectedWish.color }}
                />
                {rankInfo(selectedWish.rank).label} · пожелание на 2027
                {selectedBadge?.image ? ` · ${selectedBadge.label}` : ''}
              </div>
            </div>
          </div>
          {selectedBadge?.image && (
            <img
              className="panel-badge"
              src={selectedBadge.image}
              alt={selectedBadge.label}
            />
          )}
          <p className="wish-panel-text">{selectedWish.text}</p>
          <div className="wish-panel-foot">
            {myWish && myWish.id === selectedWish.id ? (
              <button className="btn btn-ghost btn-small" onClick={() => setModalOpen(true)}>
                Изменить моё пожелание
              </button>
            ) : (
              <span className="wish-panel-hint">Пусть сбудется ✨</span>
            )}
          </div>
        </aside>
      )}

      {mode === '2d' && selectedWish && !modalOpen && (
        <div
          className="modal-backdrop detail-backdrop"
          onMouseDown={(e) => e.target === e.currentTarget && setSelectedId(null)}
        >
          <div className="wish-detail-card" role="dialog" aria-modal="true" aria-label="Пожелание">
            <button
              className="icon-btn wish-panel-close"
              onClick={() => setSelectedId(null)}
              aria-label="Закрыть"
            >
              ✕
            </button>
            <div className="wish-panel-head">
              <Avatar url={selectedWish.avatarUrl} nickname={selectedWish.nickname} size={52} />
              <div>
                <div className="wish-panel-name">{selectedWish.nickname}</div>
                <div className="wish-panel-meta">
                  <span
                    className="ornament-dot small"
                    style={{ background: selectedWish.color }}
                  />
                  пожелание на 2027
                  {selectedBadge?.image ? ` · ${selectedBadge.label}` : ''}
                </div>
              </div>
            </div>
            {selectedBadge?.image && (
              <img
                className="panel-badge detail-panel-badge"
                src={selectedBadge.image}
                alt={selectedBadge.label}
              />
            )}
            <p className="wish-panel-text">{selectedWish.text}</p>
            <div className="wish-panel-foot">
              {myWish && myWish.id === selectedWish.id ? (
                <button className="btn btn-ghost btn-small" onClick={() => setModalOpen(true)}>
                  Изменить моё пожелание
                </button>
              ) : (
                <span className="wish-panel-hint">Пусть сбудется ✨</span>
              )}
            </div>
          </div>
        </div>
      )}

      {mode === '3d' && data.wishes.length === 0 && (
        <div className="empty-hint">
          <span>На ёлке пока ни одной игрушки — стань первым!</span>
        </div>
      )}

      {modalOpen && user && canWrite && (
        <WishModal
          myWish={myWish}
          isAdmin={user.isAdmin}
          rank={user.rank}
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

export default function App() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (path === '/admin' || path.startsWith('/admin/')) {
    return <AdminPage />;
  }
  return <HomePage />;
}

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { PublicWish } from '../../../../backend/shared/types';
import { useMobileUi } from '../../lib/device';
import { isOfflineArchive } from '../../lib/export3d';
import MeetupPhotoModal from '../MeetupPhotoModal';
import NewYearCountdown from '../NewYearCountdown';
import TreeScene from '../TreeScene';
import WishModal from '../WishModal';
import type { HoverInfo, SceneKind } from '../scene/types';
import { HomeHeader } from './HomeHeader';
import { SceneLoadBoundary, SceneLoading } from './HomeLoading';
import { HomeNotices } from './HomeNotices';
import { SceneControls } from './SceneControls';
import { WishPanel, WishTooltip } from './WishDetails';
import { WishDock } from './WishDock';
import { useHomeSession } from './useHomeSession';

const EMPTY_WISHES: PublicWish[] = [];

export default function HomePage() {
  const [hover, setHover] = useState<HoverInfo | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [meetupPhotoOpen, setMeetupPhotoOpen] = useState(false);
  const [requestedScene, setRequestedScene] = useState<SceneKind>('square');
  const [presentedScene, setPresentedScene] = useState<SceneKind | null>(null);
  const [sceneFailed, setSceneFailed] = useState(false);
  const [animatedWishId, setAnimatedWishId] = useState<number | null>(null);
  const [snow, setSnow] = useState(true);
  const [autoRotate, setAutoRotate] = useState(true);
  const mobile = useMobileUi();
  const [touchHint, setTouchHint] = useState(true);

  const { data, loadError, refresh, toast, setToast, busyLogout, handleLogout } = useHomeSession(() => {
    setSelectedId(null);
    setModalOpen(false);
  });

  const scene = presentedScene ?? 'square';
  const sceneReady = presentedScene !== null && !sceneFailed;
  const sceneError = sceneFailed ? 'Не удалось загрузить 3D-сцену' : !data ? loadError : null;
  const activeWishes = scene === 'square' ? (data?.wishes ?? EMPTY_WISHES) : EMPTY_WISHES;
  const activeMyWish = scene === 'square' ? (data?.myWish ?? null) : null;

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
      setAnimatedWishId(wish.id);
      await refresh();
      setSelectedId(wish.id);
      setToast('✨ Игрушка повешена на ёлку! Пусть желание сбудется.');
    },
    [refresh, setToast],
  );

  const handleDeleted = useCallback(async () => {
    setModalOpen(false);
    setSelectedId(null);
    await refresh();
    setToast('Игрушка убрана с ёлки.');
  }, [refresh, setToast]);

  useEffect(() => {
    if (!mobile || !touchHint || !sceneReady) return;
    const timer = window.setTimeout(() => setTouchHint(false), 9000);
    return () => window.clearTimeout(timer);
  }, [mobile, touchHint, sceneReady]);

  const handleEnterRoom = useCallback(() => {
    setRequestedScene('room');
  }, []);

  const handleLeaveRoom = useCallback(() => {
    setRequestedScene('square');
    setSelectedId(null);
    setHover(null);
    setMeetupPhotoOpen(false);
  }, []);

  const handleOpenMeetupPhoto = useCallback(() => setMeetupPhotoOpen(true), []);

  const handleEnterBar = useCallback(() => {
    setRequestedScene('bar');
  }, []);

  const handleLeaveBar = useCallback(() => {
    setRequestedScene('square');
    setSelectedId(null);
    setHover(null);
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

  const handleSceneReady = useCallback((location: SceneKind) => {
    setPresentedScene(location);
    if (location === 'square') return;
    setAnimatedWishId(null);
    setSelectedId(null);
    setHover(null);
    setTouchHint(false);
    setModalOpen(false);
  }, []);

  const user = data?.user;
  const canWrite = Boolean(user && !user.banned && (data?.settings.submissionsOpen || user.isAdmin));
  const suggestedSlot = activeWishes.reduce((max, w) => Math.max(max, w.slot), -1) + 1;

  const offlineArchive = isOfflineArchive();

  return (
    <div className="home mode-3d">
      <SceneLoading
        ready={sceneReady}
        error={sceneError}
        onRetry={() => {
          if (sceneFailed) window.location.reload();
          else void refresh();
        }}
      />
      <main
        aria-label="Сцена ёлки желаний"
        className={`scene-wrap ${hover ? 'is-hovering' : ''} scene-${scene}`}
        onPointerDown={() => {
          if (touchHint) setTouchHint(false);
        }}
      >
        <SceneLoadBoundary onError={() => setSceneFailed(true)}>
          <TreeScene
            wishes={data?.wishes ?? null}
            scene={requestedScene}
            animatedWishId={animatedWishId}
            snow={snow}
            autoRotate={autoRotate && !modalOpen}
            selectedId={selectedId}
            onHoverChange={setHover}
            onSelect={handleSelectWish}
            onClearSelection={handleClearSelection}
            onReady={handleSceneReady}
            onEnterRoom={handleEnterRoom}
            onOpenMeetupPhoto={handleOpenMeetupPhoto}
            onEnterBar={handleEnterBar}
            onManualRotate={handleManualRotate}
          />
        </SceneLoadBoundary>
      </main>
      <div className="vignette" aria-hidden="true" />

      {sceneReady && data && (
        <HomeHeader
          user={data.user}
          devMode={data.devMode}
          loginEnabled={data.loginEnabled}
          offlineArchive={offlineArchive}
          busyLogout={busyLogout}
          onLogout={() => void handleLogout()}
        />
      )}

      <NewYearCountdown />

      {data && <HomeNotices announcement={data.settings.announcement} empty={scene === 'square' && data.wishes.length === 0} />}
      {sceneReady && mobile && touchHint && scene === 'square' && !selectedWish && !modalOpen && (
        <div className="touch-hint" role="status">
          Проведи по ёлке — вращать · двумя пальцами — масштаб
        </div>
      )}

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}

      {sceneReady && (
        <SceneControls
          scene={scene}
          snow={snow}
          autoRotate={autoRotate}
          onToggleSnow={() => setSnow((v) => !v)}
          onToggleRotate={() => setAutoRotate((v) => !v)}
        />
      )}

      {sceneReady && scene === 'square' && data ? (
        <WishDock data={data} canWrite={canWrite} offlineArchive={offlineArchive} onEdit={() => setModalOpen(true)} />
      ) : (
        <div className="cta-dock" />
      )}

      {scene !== 'square' && (
        <button
          type="button"
          className="btn btn-primary room-exit"
          onClick={scene === 'bar' ? handleLeaveBar : handleLeaveRoom}
        >
          ← На площадь
        </button>
      )}

      {hover && !selectedWish && !modalOpen && <WishTooltip hover={hover} />}
      {selectedWish && !modalOpen && (
        <WishPanel
          wish={selectedWish}
          onClose={handleClearSelection}
          onEdit={canWrite && activeMyWish?.id === selectedWish.id ? () => setModalOpen(true) : undefined}
        />
      )}

      {modalOpen && user && canWrite && scene === 'square' && (
        <WishModal
          myWish={activeMyWish}
          wishes={activeWishes}
          isAdmin={user.isAdmin}
          slot={activeMyWish?.slot ?? suggestedSlot}
          variant="main"
          defaultNickname={user.nickname}
          onClose={() => setModalOpen(false)}
          onSaved={(wish) => void handleSaved(wish)}
          onDeleted={() => void handleDeleted()}
        />
      )}

      {meetupPhotoOpen && scene === 'room' && (
        <MeetupPhotoModal onClose={() => setMeetupPhotoOpen(false)} />
      )}
    </div>
  );
}

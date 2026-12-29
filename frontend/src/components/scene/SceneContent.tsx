import { OrbitControls } from '@react-three/drei';
import { type ThreeEvent, useFrame } from '@react-three/fiber';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import type { PublicWish } from '../../../../backend/shared/types';
import { ornamentPlacement, ornamentRadialInset, type OrnamentSwing } from '../tree/ornamentPlacement';
import { CameraDirector } from './CameraDirector';
import { BAR_TARGET, barCameraPosition, HOME_TARGET, homeCameraPosition } from './cameraPositions';
import { SceneLayer } from './SceneLayer';
import { SceneLocation } from './SceneLocation';
import { SceneTree } from './SceneTree';
import { SNOW_COUNT, SNOW_COUNT_MOBILE, Snowfall } from './Snowfall';
import type { TreeSceneProps } from './types';
import { useSceneGestures } from './useSceneGestures';

const SnowfallMemo = memo(Snowfall);
const SceneTreeMemo = memo(SceneTree);
const EMPTY_WISHES: PublicWish[] = [];

function SceneContent({
  wishes,
  scene,
  animatedWishId,
  snow,
  autoRotate,
  selectedId,
  onHoverChange,
  onSelect,
  onClearSelection,
  onEnterRoom,
  onOpenMeetupPhoto,
  onEnterBar,
  onKaban,
  onManualRotate,
  onWishesMounted,
  mobile,
}: TreeSceneProps & { mobile: boolean; onWishesMounted?: (wishes: PublicWish[]) => void }) {
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const interactRef = useRef(0);
  const treeInteractRef = useRef(0);
  const cameraOverrideRef = useRef(false);
  const treeRef = useRef<THREE.Group>(null);
  const swingRef = useRef<OrnamentSwing>({ velocity: 0, delta: 0 });
  const homeDistance = useMemo(() => {
    const [x, y, z] = homeCameraPosition();
    return Math.hypot(x, y - HOME_TARGET[1], z);
  }, []);
  const barHomeDistance = useMemo(() => {
    const [x, y, z] = barCameraPosition();
    return Math.hypot(x, y - BAR_TARGET[1], z);
  }, []);
  const selectedPlacement = useMemo(() => {
    if (scene !== 'square' || selectedId == null) return null;
    const wish = wishes.find((w) => w.id === selectedId);
    return wish ? ornamentPlacement(wish.slot, wish.spot, ornamentRadialInset(wish)) : null;
  }, [wishes, scene, selectedId]);

  const dragRef = useSceneGestures({
    scene,
    treeRotationLocked: selectedPlacement !== null,
    treeRef,
    swingRef,
    interactRef,
    treeInteractRef,
    cameraOverrideRef,
    homeDistance,
    barHomeDistance,
    onManualRotate,
  });

  useEffect(() => {
    cameraOverrideRef.current = false;
  }, [selectedId]);

  useFrame((_, delta) => {
    const g = treeRef.current;
    if (!g || scene === 'bar') return;
    if (selectedPlacement) {
      // Turn the tree like a turntable so the selected toy faces the camera (+z).
      const target = selectedPlacement.angle - Math.PI / 2;
      let diff = target - g.rotation.y;
      diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      g.rotation.y += diff * Math.min(1, delta * 4.2);
    } else if (
      autoRotate &&
      hoveredId === null &&
      dragRef.current.mode !== 'tree' &&
      performance.now() - treeInteractRef.current > 1400
    ) {
      g.rotation.y += delta * 0.14;
    }
    // Manual drag impulse → ornaments sway gently and settle back to rest.
    const sw = swingRef.current;
    const instant = sw.delta / Math.max(delta, 0.001);
    sw.delta = 0;
    sw.velocity += (instant - sw.velocity) * Math.min(1, delta * 9);
    if (Math.abs(sw.velocity) < 0.0005) sw.velocity = 0;
  });

  const callbacksRef = useRef({ onHoverChange, onSelect });
  callbacksRef.current = { onHoverChange, onSelect };

  const handleHoverStart = useCallback((wish: PublicWish, event: ThreeEvent<PointerEvent>) => {
    // Touch screens tap-to-open the panel; no hover tooltip on touch.
    if (event.nativeEvent.pointerType === 'touch') return;
    setHoveredId(wish.id);
    callbacksRef.current.onHoverChange({
      wish,
      x: event.nativeEvent.clientX,
      y: event.nativeEvent.clientY,
    });
  }, []);
  const handleHoverMove = useCallback((wish: PublicWish, event: ThreeEvent<PointerEvent>) => {
    if (event.nativeEvent.pointerType === 'touch') return;
    callbacksRef.current.onHoverChange({
      wish,
      x: event.nativeEvent.clientX,
      y: event.nativeEvent.clientY,
    });
  }, []);
  const handleHoverEnd = useCallback((wish: PublicWish) => {
    setHoveredId((prev) => (prev === wish.id ? null : prev));
    callbacksRef.current.onHoverChange(null);
  }, []);
  const handleSelect = useCallback(
    (wish: PublicWish) => {
      // A finger wobbles more than a mouse: allow a slightly larger tap radius.
      if (dragRef.current.moved > (mobile ? 10 : 6)) return;
      callbacksRef.current.onSelect(wish);
    },
    [mobile],
  );

  useEffect(() => {
    if (hoveredId !== null && (scene !== 'square' || !wishes.some((w) => w.id === hoveredId))) {
      setHoveredId(null);
      callbacksRef.current.onHoverChange(null);
    }
  }, [wishes, scene, hoveredId]);

  const inRoom = scene === 'room';
  const inBar = scene === 'bar';
  const inInterior = inRoom || inBar;
  return (
    <>
      <SceneLocation
        scene={scene}
        mobile={mobile}
        onEnterRoom={onEnterRoom}
        onOpenMeetupPhoto={onOpenMeetupPhoto}
        onEnterBar={onEnterBar}
        onKaban={onKaban}
      />
      <SceneLayer active={!inBar}>
        <SceneTreeMemo
          inRoom={inRoom}
          mobile={mobile}
          treeRef={treeRef}
          wishes={inRoom ? EMPTY_WISHES : wishes}
          animatedWishId={animatedWishId}
          onMounted={onWishesMounted}
          hoveredWishId={hoveredId}
          selectedId={selectedId}
          swingRef={swingRef}
          onHoverStart={handleHoverStart}
          onHoverMove={handleHoverMove}
          onHoverEnd={handleHoverEnd}
          onSelect={handleSelect}
        />
      </SceneLayer>
      {!inInterior && (
        <SnowfallMemo enabled={snow} count={mobile ? SNOW_COUNT_MOBILE : SNOW_COUNT} />
      )}

      <OrbitControls
        makeDefault
        enablePan={false}
        enableRotate={false}
        enableZoom={selectedPlacement === null}
        enableDamping
        dampingFactor={0.06}
        target={inBar ? BAR_TARGET : HOME_TARGET}
        minDistance={inBar ? 2.2 : 3.4}
        maxDistance={inRoom ? homeDistance + 0.2 : inBar ? barHomeDistance + 3.5 : 40}
        zoomSpeed={0.75}
        onStart={() => {
          interactRef.current = performance.now();
        }}
        onEnd={() => {
          interactRef.current = performance.now();
        }}
      />
      <CameraDirector
        selectedPlacement={selectedPlacement}
        interactRef={interactRef}
        cameraOverrideRef={cameraOverrideRef}
        scene={scene}
        mobile={mobile}
      />

      <mesh
        visible={false}
        onClick={(e) => {
          e.stopPropagation();
          onClearSelection();
        }}
      >
        <boxGeometry args={[0.1, 0.1, 0.1]} />
      </mesh>
    </>
  );
}

export const SceneContentMemo = memo(SceneContent);

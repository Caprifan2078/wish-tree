import { useFrame, useThree } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { OrnamentPlacement } from '../tree/ornamentPlacement';
import { BAR_TARGET, barCameraPosition, HOME_TARGET, homeCameraPosition, ROOM_TREE_SCALE } from './cameraPositions';
import type { SceneKind } from './types';

interface CameraFlight {
  fromPos: THREE.Vector3;
  toPos: THREE.Vector3;
  fromTarget: THREE.Vector3;
  toTarget: THREE.Vector3;
  p1: THREE.Vector3;
  p2: THREE.Vector3;
  start: number;
  dur: number;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function CameraDirector({
  selectedPlacement,
  interactRef,
  cameraOverrideRef,
  scene,
  mobile,
}: {
  selectedPlacement: OrnamentPlacement | null;
  interactRef: { current: number };
  cameraOverrideRef: { current: boolean };
  scene: SceneKind;
  mobile: boolean;
}) {
  const camera = useThree((state) => state.camera);
  const controls = useThree((state) => state.controls) as unknown as {
    target: THREE.Vector3;
    update?: () => void;
  } | null;
  const wasFocused = useRef(false);
  const needsRestore = useRef(false);
  const savedPos = useRef(new THREE.Vector3());
  const savedTarget = useRef(new THREE.Vector3(0, 4.1, 0));
  const targetVec = useMemo(() => new THREE.Vector3(), []);
  const posVec = useMemo(() => new THREE.Vector3(), []);
  const homePos = useMemo(
    () => new THREE.Vector3(...(scene === 'bar' ? barCameraPosition() : homeCameraPosition())),
    [scene],
  );
  const reduceMotion = useMemo(
    () =>
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  );
  const flight = useRef<CameraFlight | null>(null);
  const previousScene = useRef(scene);
  const goTo = useRef<{ pos: THREE.Vector3; target: THREE.Vector3; duration: number } | null>(null);
  const c1 = useMemo(() => new THREE.Vector3(), []);
  const c2 = useMemo(() => new THREE.Vector3(), []);
  const bez = useMemo(() => new THREE.Vector3(), []);
  const persp = camera as THREE.PerspectiveCamera;

  const resetFov = () => {
    if ('fov' in persp && persp.fov !== 38) {
      persp.fov = 38;
      persp.updateProjectionMatrix();
    }
  };

  useLayoutEffect(() => {
    const returningToSquare = scene === 'square' && previousScene.current !== 'square';
    previousScene.current = scene;
    wasFocused.current = false;
    needsRestore.current = false;
    flight.current = null;
    resetFov();
    goTo.current = {
      pos: homePos.clone(),
      target: new THREE.Vector3(...(scene === 'bar' ? BAR_TARGET : HOME_TARGET)),
      duration: reduceMotion || returningToSquare ? 0 : scene === 'square' ? 0.65 : 0.8,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [homePos, reduceMotion, scene]);

  useFrame((_, delta) => {
    if (!controls) return;
    const now = performance.now();
    const activeNow = now - interactRef.current < 120;
    const focused = selectedPlacement !== null;

    const immediate = goTo.current;
    if (immediate?.duration === 0) {
      goTo.current = null;
      camera.position.copy(immediate.pos);
      controls.target.copy(immediate.target);
      camera.lookAt(controls.target);
      controls.update?.();
    }

    if (focused && selectedPlacement) {
      if (!wasFocused.current) {
        savedPos.current.copy(camera.position);
        savedTarget.current.copy(controls.target);
        wasFocused.current = true;
        needsRestore.current = false;
        flight.current = null;
        goTo.current = null;
        resetFov();
      }
      // Let the user inspect the toy from another angle once they drag the camera.
      if (cameraOverrideRef.current) return;
      const k = 1 - Math.exp(-delta * 4.2);
      const scale = scene === 'room' ? ROOM_TREE_SCALE : 1;
      // The tree turns to bring the chosen toy to the front (+z), so its world
      // position after the turn is fixed and does not depend on the current angle.
      const radius = Math.hypot(selectedPlacement.x, selectedPlacement.z) * scale;
      const wy = selectedPlacement.y * scale;
      // Narrow portrait screens need a wider shot; the bottom sheet hides the lower part.
      targetVec.set(0, wy - (mobile ? 0.6 : 0), radius * 0.62);
      posVec.set(0, wy + (mobile ? 1.6 : 1.25), radius + (mobile ? 13.5 : 9.3));
      controls.target.lerp(targetVec, k);
      camera.position.lerp(posVec, k);
      camera.lookAt(controls.target);
      controls.update?.();
      return;
    }

    if (wasFocused.current) {
      wasFocused.current = false;
      needsRestore.current = true;
    }

    if (activeNow) {
      // The user grabbed the camera or tree: cancel any automatic flight immediately.
      needsRestore.current = false;
      flight.current = null;
      goTo.current = null;
      savedPos.current.copy(camera.position);
      savedTarget.current.copy(controls.target);
      resetFov();
      return;
    }

    // Smoothly return to the saved camera after closing a focused wish.
    if (needsRestore.current) {
      const k = 1 - Math.exp(-delta * 4.6);
      controls.target.lerp(savedTarget.current, k);
      camera.position.lerp(savedPos.current, k);
      camera.lookAt(controls.target);
      controls.update?.();
      if (
        camera.position.distanceTo(savedPos.current) < 0.05 &&
        controls.target.distanceTo(savedTarget.current) < 0.03
      ) {
        camera.position.copy(savedPos.current);
        controls.target.copy(savedTarget.current);
        camera.lookAt(controls.target);
        controls.update?.();
        needsRestore.current = false;
      }
      return;
    }

    // Build a cinematic flight for the queued destination (tree, character or intro).
    if (!flight.current && goTo.current) {
      const g = goTo.current;
      goTo.current = null;
      const dist = camera.position.distanceTo(g.pos);
      if (dist < 0.02 && controls.target.distanceTo(g.target) < 0.02) {
        camera.position.copy(g.pos);
        controls.target.copy(g.target);
        camera.lookAt(controls.target);
        controls.update?.();
        return;
      }
      const fromPos = camera.position.clone();
      const toPos = g.pos.clone();
      const lift = Math.min(2.4, dist * 0.11) + 0.25;
      const dx = toPos.x - fromPos.x;
      const dz = toPos.z - fromPos.z;
      const horiz = Math.hypot(dx, dz) || 1;
      const side = Math.min(1.8, dist * 0.075);
      const perpX = -dz / horiz;
      const perpZ = dx / horiz;
      const dotOut = (fromPos.x + toPos.x) * perpX + (fromPos.z + toPos.z) * perpZ;
      const sign = dotOut >= 0 ? 1 : -1;
      c1.copy(fromPos).lerp(toPos, 0.32);
      c1.x += perpX * sign * side;
      c1.y += lift * 0.85;
      c1.z += perpZ * sign * side;
      c2.copy(fromPos).lerp(toPos, 0.68);
      c2.x += perpX * sign * side * 0.6;
      c2.y += lift * 0.95;
      c2.z += perpZ * sign * side * 0.6;
      flight.current = {
        fromPos,
        toPos,
        fromTarget: controls.target.clone(),
        toTarget: g.target.clone(),
        p1: c1.clone(),
        p2: c2.clone(),
        start: now,
        dur: g.duration,
      };
    }

    if (flight.current) {
      const f = flight.current;
      const raw = Math.min(1, Math.max(0, (now - f.start) / (f.dur * 1000)));
      const e = easeInOutCubic(raw);
      const u = 1 - e;
      const b0 = u * u * u;
      const b1 = 3 * u * u * e;
      const b2 = 3 * u * e * e;
      const b3 = e * e * e;
      bez
        .set(0, 0, 0)
        .addScaledVector(f.fromPos, b0)
        .addScaledVector(f.p1, b1)
        .addScaledVector(f.p2, b2)
        .addScaledVector(f.toPos, b3);
      camera.position.copy(bez);
      controls.target.lerpVectors(f.fromTarget, f.toTarget, e);
      camera.lookAt(controls.target);
      if ('fov' in persp) {
        // A subtle breath of zoom mid-flight makes the arrival feel more alive.
        persp.fov = 38 + Math.sin(e * Math.PI) * 1.6;
        persp.updateProjectionMatrix();
      }
      controls.update?.();
      if (raw >= 1) {
        camera.position.copy(f.toPos);
        controls.target.copy(f.toTarget);
        resetFov();
        camera.lookAt(controls.target);
        controls.update?.();
        flight.current = null;
      }
    }
  });
  return null;
}

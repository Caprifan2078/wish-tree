import { useThree } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from 'react';
import * as THREE from 'three';
import type { OrnamentSwing } from '../tree/ornamentPlacement';
import type { SceneKind } from './types';

interface SceneGesturesOptions {
  scene: SceneKind;
  treeRotationLocked: boolean;
  treeRef: RefObject<THREE.Group | null>;
  swingRef: RefObject<OrnamentSwing>;
  interactRef: RefObject<number>;
  treeInteractRef: RefObject<number>;
  cameraOverrideRef: RefObject<boolean>;
  homeDistance: number;
  barHomeDistance: number;
  onManualRotate?: () => void;
}

export function useSceneGestures({
  scene,
  treeRotationLocked,
  treeRef,
  swingRef,
  interactRef,
  treeInteractRef,
  cameraOverrideRef,
  homeDistance,
  barHomeDistance,
  onManualRotate,
}: SceneGesturesOptions) {
  const onManualRotateRef = useRef(onManualRotate);
  onManualRotateRef.current = onManualRotate;
  const sceneRef = useRef(scene);
  sceneRef.current = scene;
  const treeRotationLockedRef = useRef(treeRotationLocked);
  treeRotationLockedRef.current = treeRotationLocked;
  const dragRef = useRef({
    mode: 'none' as 'none' | 'tree' | 'camera' | 'pan',
    pointerId: -1,
    lastX: 0,
    lastY: 0,
    moved: 0,
    notified: false,
  });
  // Active touches (pointerId → position) and two-finger pinch zoom state.
  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const pinchRef = useRef<{ dist: number } | null>(null);
  const gl = useThree((state) => state.gl);
  useLayoutEffect(() => {
    // Unmounting a scene's objects does not fire their pointer-out handlers.
    gl.domElement.style.cursor = '';
  }, [gl, scene]);
  const camera = useThree((state) => state.camera);
  const controls = useThree((state) => state.controls) as unknown as {
    target: THREE.Vector3;
    update?: () => void;
  } | null;
  const treeHitMesh = useMemo(() => {
    const geo = new THREE.ConeGeometry(2.95, 6.8, 18, 1, true);
    geo.translate(0, 4.55, 0);
    const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial());
    mesh.updateMatrixWorld(true);
    return mesh;
  }, []);
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const orbitNdc = useMemo(() => new THREE.Vector2(), []);
  const orbitVec = useMemo(() => new THREE.Vector3(), []);
  const orbitSph = useMemo(() => new THREE.Spherical(), []);
  const panRight = useMemo(() => new THREE.Vector3(), []);
  const panUp = useMemo(() => new THREE.Vector3(), []);
  const panMove = useMemo(() => new THREE.Vector3(), []);
  const panTarget = useMemo(() => new THREE.Vector3(), []);
  useEffect(
    () => () => {
      treeHitMesh.geometry.dispose();
      (treeHitMesh.material as THREE.Material).dispose();
    },
    [treeHitMesh],
  );

  // Grab the tree to spin it 360°; drag the background to orbit the camera;
  // right-drag pans, wheel zooms. Both the tree and the camera stay fully controllable.
  useEffect(() => {
    const el = gl.domElement;
    const onContextMenu = (e: Event) => e.preventDefault();
    const pinchDistance = () => {
      const pts = [...pointersRef.current.values()];
      if (pts.length < 2) return 0;
      return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    };
    const onDown = (e: PointerEvent) => {
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (e.pointerType !== 'mouse' && pointersRef.current.size >= 2) {
        // Two fingers on a touch screen pinch-zoom instead of rotating.
        dragRef.current.mode = 'none';
        dragRef.current.moved = 99;
        pinchRef.current = { dist: Math.max(1, pinchDistance()) };
        interactRef.current = performance.now();
        treeInteractRef.current = interactRef.current;
        return;
      }
      if (!e.isPrimary) return;
      if (e.pointerType === 'mouse' && e.button !== 0 && e.button !== 2) return;
      if (e.pointerType !== 'mouse' && e.button !== 0) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      let mode: 'tree' | 'camera' | 'pan' = 'camera';
      if (e.pointerType === 'mouse' && e.button === 2) {
        mode = 'pan';
      } else {
        orbitNdc.set(
          ((e.clientX - rect.left) / rect.width) * 2 - 1,
          -((e.clientY - rect.top) / rect.height) * 2 + 1,
        );
        raycaster.setFromCamera(orbitNdc, camera);
        mode =
          sceneRef.current !== 'bar' && raycaster.intersectObject(treeHitMesh, false).length > 0
            ? 'tree'
            : 'camera';
      }
      dragRef.current = {
        mode,
        pointerId: e.pointerId,
        lastX: e.clientX,
        lastY: e.clientY,
        moved: 0,
        notified: false,
      };
      interactRef.current = performance.now();
      if (mode === 'tree') treeInteractRef.current = interactRef.current;
    };
    const onMove = (e: PointerEvent) => {
      const tracked = pointersRef.current.get(e.pointerId);
      if (tracked) {
        tracked.x = e.clientX;
        tracked.y = e.clientY;
      }
      const pinch = pinchRef.current;
      if (pinch && pointersRef.current.size >= 2) {
        const dist = Math.max(1, pinchDistance());
        if (dist !== pinch.dist && controls) {
          orbitVec.copy(camera.position).sub(controls.target);
          const minD = sceneRef.current === 'bar' ? 2.2 : 4.6;
          const maxD =
            sceneRef.current === 'room'
              ? homeDistance + 0.2
              : sceneRef.current === 'bar'
                ? barHomeDistance + 3.5
                : 30;
          orbitVec.setLength(
            THREE.MathUtils.clamp(orbitVec.length() * (pinch.dist / dist), minD, maxD),
          );
          camera.position.copy(controls.target).add(orbitVec);
          camera.lookAt(controls.target);
          controls.update?.();
          interactRef.current = performance.now();
          treeInteractRef.current = interactRef.current;
          if (!dragRef.current.notified) {
            dragRef.current.notified = true;
            onManualRotateRef.current?.();
          }
        }
        pinch.dist = dist;
        return;
      }
      const d = dragRef.current;
      if (d.mode === 'none' || e.pointerId !== d.pointerId) return;
      const dx = e.clientX - d.lastX;
      const dy = e.clientY - d.lastY;
      if (dx === 0 && dy === 0) return;
      d.lastX = e.clientX;
      d.lastY = e.clientY;
      d.moved += Math.abs(dx) + Math.abs(dy);
      if (d.mode === 'tree') {
        if (treeRotationLockedRef.current) return;
        const g = treeRef.current;
        const dRot = dx * 0.0085;
        if (g) g.rotation.y += dRot;
        swingRef.current.delta += dRot;
        if (!d.notified && d.moved > 5) {
          d.notified = true;
          onManualRotateRef.current?.();
        }
      } else if (controls) {
        if (d.mode === 'camera') {
          if (d.moved > 4) cameraOverrideRef.current = true;
          orbitVec.copy(camera.position).sub(controls.target);
          orbitSph.setFromVector3(orbitVec);
          const maxTheta = 1.0;
          const barMode = sceneRef.current === 'bar';
          orbitSph.theta = THREE.MathUtils.clamp(
            orbitSph.theta - dx * 0.0055,
            barMode ? -0.68 : -maxTheta,
            barMode ? 0.68 : maxTheta,
          );
          if (sceneRef.current === 'room') {
            orbitSph.theta = THREE.MathUtils.clamp(orbitSph.theta, -0.38, 0.38);
          }
          orbitSph.phi = THREE.MathUtils.clamp(
            orbitSph.phi - dy * 0.0045,
            barMode ? Math.PI * 0.3 : Math.PI * 0.24,
            Math.PI * 0.56,
          );
          orbitVec.setFromSpherical(orbitSph);
          camera.position.copy(controls.target).add(orbitVec);
          camera.lookAt(controls.target);
          controls.update?.();
        } else {
          const dist = camera.position.distanceTo(controls.target);
          const scale = dist * 0.0014;
          panRight.setFromMatrixColumn(camera.matrixWorld, 0);
          panUp.setFromMatrixColumn(camera.matrixWorld, 1);
          panMove
            .set(0, 0, 0)
            .addScaledVector(panRight, -dx * scale)
            .addScaledVector(panUp, dy * scale);
          // Keep the view anchored near the square so panning can never get lost
          // and zooming out always returns to a full overview.
          panTarget.copy(controls.target).add(panMove);
          const barMode = sceneRef.current === 'bar';
          const limit = sceneRef.current === 'room' ? 2.4 : barMode ? 3.6 : 4.8;
          panTarget.x = THREE.MathUtils.clamp(panTarget.x, -limit, limit);
          panTarget.z = THREE.MathUtils.clamp(panTarget.z, -limit, limit);
          panTarget.y = THREE.MathUtils.clamp(
            panTarget.y,
            barMode ? 1.4 : 2.2,
            sceneRef.current === 'room' ? 6.0 : barMode ? 4.6 : 6.8,
          );
          panMove.copy(panTarget).sub(controls.target);
          controls.target.copy(panTarget);
          camera.position.add(panMove);
          camera.lookAt(controls.target);
          controls.update?.();
        }
      }
      interactRef.current = performance.now();
      if (d.mode === 'tree') treeInteractRef.current = interactRef.current;
    };
    const onUp = (e: PointerEvent) => {
      pointersRef.current.delete(e.pointerId);
      if (pinchRef.current) {
        if (pointersRef.current.size < 2) pinchRef.current = null;
        if (dragRef.current.mode === 'none') {
          interactRef.current = performance.now();
          return;
        }
      }
      if (dragRef.current.mode === 'none') return;
      if (e.pointerId !== dragRef.current.pointerId) return;
      const endedMode = dragRef.current.mode;
      dragRef.current.mode = 'none';
      interactRef.current = performance.now();
      if (endedMode === 'tree') treeInteractRef.current = interactRef.current;
    };
    el.addEventListener('contextmenu', onContextMenu);
    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      el.removeEventListener('contextmenu', onContextMenu);
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      pointersRef.current.clear();
      pinchRef.current = null;
    };
  }, [
    gl,
    camera,
    controls,
    treeHitMesh,
    raycaster,
    orbitNdc,
    orbitVec,
    orbitSph,
    panRight,
    panUp,
    panMove,
    panTarget,
    homeDistance,
    barHomeDistance,
    treeRef,
    swingRef,
    interactRef,
    treeInteractRef,
    cameraOverrideRef,
  ]);


  return dragRef;
}

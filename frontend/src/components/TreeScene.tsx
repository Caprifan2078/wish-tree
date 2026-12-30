import { useGLTF, useTexture } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { type ComponentProps, Suspense, useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { PublicWish } from '../../../backend/shared/types';
import { useMobileUi } from '../lib/device';
import { CRAB_MODEL_SRC } from './petKnight/CrabPet';
import { introCameraPosition } from './scene/cameraPositions';
import { SceneContentMemo } from './scene/SceneContent';
import { SceneRenderer } from './scene/SceneRenderer';
import type { SceneKind, TreeSceneProps } from './scene/types';
import { TWIG_TEXTURES } from './tree/DetailedTree';
import { BARK_TEXTURES } from './tree/TreeTrunk';
import { preloadWishTextures } from './tree/WishOrnaments';
import { wishPickingEvents } from './tree/WishPicking';

export { treeSurfaceRadius } from './tree/treeProfile';
export { type OrnamentPlacement, ornamentRadialInset, ornamentPlacement, type OrnamentSwing } from './tree/ornamentPlacement';
export { glowTexture } from './scene/glowTexture';
export { makeStarGeometry } from './tree/starGeometry';
export { DetailedTree } from './tree/DetailedTree';
export { TreeTrunk } from './tree/TreeTrunk';
export { TreeStar } from './tree/TreeStar';
export { FairyLights, LightHalos } from './tree/FairyLights';
export type { HoverInfo, SceneKind } from './scene/types';

const EMPTY_WISHES: PublicWish[] = [];

function SceneView({
  scene: requestedScene,
  canRenderSquare,
  onReady,
  ...props
}: ComponentProps<typeof SceneContentMemo> & { canRenderSquare: boolean }) {
  // Keep the current scene and camera active while the next scene's textures suspend.
  const scene = useDeferredValue(requestedScene);
  return (
    <>
      <SceneContentMemo {...props} scene={scene} />
      <SceneRenderer location={scene} canRender={scene !== 'square' || canRenderSquare} onReady={onReady} />
    </>
  );
}

export default function TreeScene({ wishes, onReady, ...props }: Omit<TreeSceneProps, 'wishes'> & {
  wishes: PublicWish[] | null;
}) {
  const camera = useMemo(() => introCameraPosition(), []);
  const mobile = useMobileUi();
  const [mountedWishes, setMountedWishes] = useState<PublicWish[] | null>(null);
  const [presentedScene, setPresentedScene] = useState<SceneKind | null>(null);
  useEffect(() => {
    useTexture.preload(BARK_TEXTURES);
    useTexture.preload(TWIG_TEXTURES);
    useTexture.preload('/clan/ornament-festive.webp');
    useTexture.preload('/clan/ornament-crest.webp');
    useGLTF.preload(CRAB_MODEL_SRC);
  }, []);
  useEffect(() => {
    if (wishes) preloadWishTextures(wishes);
  }, [wishes]);

  const handleReady = useCallback((location: SceneKind) => {
    setPresentedScene(location);
    onReady?.(location);
  }, [onReady]);
  // The ornament subtree can suspend independently of the rest of the square.
  const canRenderSquare = presentedScene === 'square' ||
    (wishes !== null && mountedWishes === wishes);

  return (
    <Canvas
      events={wishPickingEvents}
      shadows="percentage"
      dpr={mobile ? [1, 1.3] : [1, 1.6]}
      camera={{ position: camera, fov: 38, near: 0.1, far: 120 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onCreated={({ gl, scene }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.12;
        let pmrem: THREE.PMREMGenerator | undefined;
        let envScene: RoomEnvironment | undefined;
        try {
          pmrem = new THREE.PMREMGenerator(gl);
          envScene = new RoomEnvironment();
          scene.environment = pmrem.fromScene(envScene, 0.04, 0.1, 100, { size: 128 }).texture;
          scene.environmentIntensity = 0.3;
        } catch {
          /* environment reflections are optional */
        } finally {
          pmrem?.dispose();
          envScene?.dispose();
        }
      }}
      onPointerMissed={() => props.onClearSelection()}
    >
      <Suspense fallback={null}>
        <SceneView
          {...props}
          wishes={wishes ?? EMPTY_WISHES}
          mobile={mobile}
          onWishesMounted={setMountedWishes}
          canRenderSquare={canRenderSquare}
          onReady={handleReady}
        />
      </Suspense>
    </Canvas>
  );
}

import { Canvas } from '@react-three/fiber';
import { Suspense, useMemo } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { useMobileUi } from '../lib/device';
import { introCameraPosition } from './scene/cameraPositions';
import { SceneContentMemo } from './scene/SceneContent';
import type { TreeSceneProps } from './scene/types';

export { treeSurfaceRadius } from './tree/treeProfile';
export { type OrnamentPlacement, ornamentRadialInset, ornamentPlacement, type OrnamentSwing } from './tree/ornamentPlacement';
export { glowTexture } from './scene/glowTexture';
export { makeStarGeometry } from './tree/starGeometry';
export { DetailedTree } from './tree/DetailedTree';
export { TreeTrunk } from './tree/TreeTrunk';
export { TreeStar } from './tree/TreeStar';
export { FairyLights, LightHalos } from './tree/FairyLights';
export type { HoverInfo, SceneKind } from './scene/types';

export default function TreeScene(props: TreeSceneProps) {
  const camera = useMemo(() => introCameraPosition(), []);
  const mobile = useMobileUi();
  return (
    <Canvas
      shadows="soft"
      dpr={mobile ? [1, 1.3] : [1, 1.6]}
      camera={{ position: camera, fov: 38, near: 0.1, far: 120 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onCreated={({ gl, scene }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.12;
        try {
          const pmrem = new THREE.PMREMGenerator(gl);
          const envScene = new RoomEnvironment();
          scene.environment = pmrem.fromScene(envScene, 0.04).texture;
          scene.environmentIntensity = 0.3;
          pmrem.dispose();
        } catch {
          /* environment reflections are optional */
        }
      }}
      onPointerMissed={() => props.onClearSelection()}
    >
      <Suspense fallback={null}>
        <SceneContentMemo {...props} mobile={mobile} />
      </Suspense>
    </Canvas>
  );
}

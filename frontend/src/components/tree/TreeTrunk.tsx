import { useTexture } from '@react-three/drei';
import { useLayoutEffect } from 'react';
import * as THREE from 'three';

export const BARK_TEXTURES = [
  '/tree/bark-diff.webp',
  '/tree/bark-nor.webp',
  '/tree/bark-arm.webp',
];

export function TreeTrunk() {
  const [diff, normal, arm] = useTexture(BARK_TEXTURES);
  useLayoutEffect(() => {
    diff.colorSpace = THREE.SRGBColorSpace;
    for (const texture of [diff, normal, arm]) {
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.RepeatWrapping;
      texture.anisotropy = 4;
    }
    diff.repeat.set(2, 4);
    normal.repeat.set(2, 4);
    arm.repeat.set(2, 4);
  }, [diff, normal, arm]);

  return (
    <group>
      <mesh position={[0, 3.46, 0]}>
        <cylinderGeometry args={[0.09, 0.4, 6.8, 28, 16, false]} />
        <meshStandardMaterial
          map={diff}
          normalMap={normal}
          roughnessMap={arm}
          roughness={1}
          metalness={0}
          color="#e4e0d8"
        />
      </mesh>
      <mesh position={[0, 0.28, 0]}>
        <cylinderGeometry args={[0.4, 0.72, 0.62, 28, 4, false]} />
        <meshStandardMaterial
          map={diff}
          normalMap={normal}
          roughnessMap={arm}
          roughness={1}
          metalness={0}
          color="#d7d2c8"
        />
      </mesh>
      <mesh position={[0, 0.22, 0]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[2.2, 3.1, 48]} />
        <meshBasicMaterial color="#dfeaff" transparent opacity={0.24} depthWrite={false} />
      </mesh>
    </group>
  );
}

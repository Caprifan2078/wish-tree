import { useMemo } from 'react';
import * as THREE from 'three';
import { canvasTexture } from '../textures/canvasTexture';
import { drawTuft } from '../textures/drawTuft';

export function Banquette({
  x,
  z,
  len,
  rotY = 0,
  base,
  dark,
  light,
  tuftKey,
  depth = 0.62,
}: {
  x: number;
  z: number;
  len: number;
  rotY?: number;
  base: string;
  dark: string;
  light: string;
  tuftKey: string;
  depth?: number;
}) {
  const rx = Math.max(1, Math.round(len / 0.42));
  const tex = useMemo(
    () =>
      canvasTexture(
        `tuft-${tuftKey}-${rx}`,
        128,
        128,
        (c, w, h) => drawTuft(c, w, h, base, dark, light),
        [rx, 1],
      ),
    [tuftKey, rx, base, dark, light],
  );
  const seatMat = useMemo(() => new THREE.MeshStandardMaterial({ color: light, roughness: 0.58 }), [light]);
  return (
    <group position={[x, 0, z]} rotation-y={rotY}>
      <mesh position={[0, 0.22, 0]}>
        <boxGeometry args={[len, 0.44, depth]} />
        <meshStandardMaterial color={dark} roughness={0.72} />
      </mesh>
      <mesh position={[0, 0.49, 0.02]} material={seatMat}>
        <boxGeometry args={[len - 0.06, 0.14, depth - 0.06]} />
      </mesh>
      <mesh position={[0, 0.88, -depth / 2 + 0.08]}>
        <boxGeometry args={[len, 0.72, 0.15]} />
        <meshStandardMaterial map={tex} roughness={0.68} />
      </mesh>
      <mesh position={[0, 0.46, 0.01]}>
        <boxGeometry args={[len, 0.045, depth + 0.03]} />
        <meshStandardMaterial color={dark} roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.28, -depth / 2 + 0.08]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.085, 0.085, len, 12]} />
        <meshStandardMaterial color={base} roughness={0.66} />
      </mesh>
    </group>
  );
}

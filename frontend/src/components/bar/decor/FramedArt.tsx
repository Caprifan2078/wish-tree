import { useMemo } from 'react';
import * as THREE from 'three';
import { canvasTexture } from '../textures/canvasTexture';
import { type BarPrint, nDrawPrint } from '../textures/prints';

export function NFramedArt({
  x,
  y,
  z,
  w,
  h,
  rotY = 0,
  art,
  wood = '#40291b',
  brass = '#a47a44',
}: {
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  rotY?: number;
  art: THREE.Texture | BarPrint;
  wood?: string;
  brass?: string;
}) {
  const texture = useMemo(
    () => typeof art === 'string'
      ? canvasTexture(`n-print-${art}`, 288, 384, (ctx, width, height) => nDrawPrint(ctx, width, height, art))
      : art,
    [art],
  );
  const border = 0.06;
  const inset = border + 0.014;
  return (
    <group position={[x, y, z]} rotation-y={rotY}>
      <mesh>
        <boxGeometry args={[w, h, 0.07]} />
        <meshStandardMaterial color={wood} roughness={0.75} />
      </mesh>
      <mesh position={[0, 0, 0.04]}>
        <boxGeometry args={[w - 2 * border, h - 2 * border, 0.02]} />
        <meshStandardMaterial color={brass} roughness={0.54} metalness={0.28} />
      </mesh>
      {[h / 2 - border / 2, -h / 2 + border / 2].map((railY) => (
        <mesh key={railY} position={[0, railY, 0.045]}>
          <boxGeometry args={[w, border, 0.055]} />
          <meshStandardMaterial color={wood} roughness={0.58} />
        </mesh>
      ))}
      {[w / 2 - border / 2, -w / 2 + border / 2].map((railX) => (
        <mesh key={railX} position={[railX, 0, 0.045]}>
          <boxGeometry args={[border, h - 2 * border, 0.055]} />
          <meshStandardMaterial color={wood} roughness={0.58} />
        </mesh>
      ))}
      <mesh position={[0, 0, 0.051]}>
        <planeGeometry args={[w - 2 * inset, h - 2 * inset]} />
        <meshBasicMaterial map={texture} color="#f0e5d6" toneMapped={false} />
      </mesh>
    </group>
  );
}

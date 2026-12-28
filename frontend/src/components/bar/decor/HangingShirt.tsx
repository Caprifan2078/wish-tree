import { useMemo } from 'react';
import * as THREE from 'three';
import { canvasTexture } from '../textures/canvasTexture';
import { drawTshirt } from '../textures/drawTshirt';

export function HangingShirt({
  x,
  y,
  z,
  base,
  print,
  style,
  rotZ = 0,
}: {
  x: number;
  y: number;
  z: number;
  base: string;
  print: string;
  style: number;
  rotZ?: number;
}) {
  const tex = useMemo(
    () => canvasTexture(`tshirt-${style}-${base}-${print}`, 256, 320, (c, w, h) => drawTshirt(c, w, h, base, print, style)),
    [style, base, print],
  );
  return (
    <mesh position={[x, y, z]} rotation-z={rotZ}>
      <planeGeometry args={[0.66, 0.82]} />
      <meshBasicMaterial map={tex} transparent alphaTest={0.08} side={THREE.DoubleSide} toneMapped={false} />
    </mesh>
  );
}

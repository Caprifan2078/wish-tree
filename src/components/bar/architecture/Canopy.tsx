import { useMemo } from 'react';
import * as THREE from 'three';
import { nDrawStretchCeilingV2, nDrawValanceV2 } from '../textures/canopy';
import { canvasTexture } from '../textures/canvasTexture';

function NRopeSwag({
  x0,
  x1,
  z,
  top = 5.78,
  sag = 2.56,
}: {
  x0: number;
  x1: number;
  z: number;
  top?: number;
  sag?: number;
}) {
  const geo = useMemo(() => {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(x0, top, z),
      new THREE.Vector3((x0 + x1) / 2, top - sag, z),
      new THREE.Vector3(x1, top, z),
    );
    return new THREE.TubeGeometry(curve, 22, 0.022, 6, false);
  }, [x0, x1, z, top, sag]);
  return (
    <mesh geometry={geo}>
      <meshStandardMaterial color="#c8a878" roughness={0.8} />
    </mesh>
  );
}

export function NCanopy() {
  const stretch = useMemo(() => canvasTexture('n-stretch', 768, 512, nDrawStretchCeilingV2, [1.5, 1.0]), []);
  const valance = useMemo(() => canvasTexture('n-valance', 1536, 512, nDrawValanceV2), []);
  const x0 = 2.35;
  const x1 = 8.75;
  const cx = (x0 + x1) / 2;
  const w = x1 - x0;
  const swags = 4;
  const sw = w / swags;
  return (
    <group>
      {/* stretched damask ceiling under the brick vault over the bar */}
      <mesh position={[cx, 5.9, -5.79]} rotation-x={Math.PI / 2}>
        <planeGeometry args={[w, 3.02]} />
        <meshBasicMaterial map={stretch} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      {/* front beam + hanger rods */}
      <mesh position={[cx, 5.98, -4.3]}>
        <boxGeometry args={[w, 0.15, 0.14]} />
        <meshStandardMaterial color="#24160c" roughness={0.7} />
      </mesh>
      {[3.1, 5.55, 8.1].map((x) => (
        <mesh key={x} position={[x, 6.36, -4.3]}>
          <cylinderGeometry args={[0.018, 0.018, 0.72, 6]} />
          <meshStandardMaterial color="#181310" roughness={0.5} metalness={0.4} />
        </mesh>
      ))}
      {/* navy fabric valance with ornate band and scalloped edge */}
      <mesh position={[cx, 5.0, -4.27]}>
        <planeGeometry args={[w, 1.9]} />
        <meshBasicMaterial map={valance} transparent alphaTest={0.02} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      {/* warm strip along the beam */}
      <mesh position={[cx, 5.88, -4.39]}>
        <boxGeometry args={[w - 0.3, 0.03, 0.05]} />
        <meshBasicMaterial color="#ffd88a" toneMapped={false} transparent opacity={0.8} />
      </mesh>
      {/* rope swags and gold tassels */}
      {Array.from({ length: swags }, (_, i) => {
        const sx0 = x0 + i * sw;
        const sx1 = sx0 + sw;
        const mid = (sx0 + sx1) / 2;
        return (
          <group key={i}>
            <NRopeSwag x0={sx0} x1={sx1} z={-4.15} top={5.78} sag={2.56} />
            <group position={[mid, 4.5, -4.12]}>
              <mesh position={[0, 0.1, 0]}>
                <cylinderGeometry args={[0.024, 0.024, 0.12, 8]} />
                <meshStandardMaterial color="#c9a24a" roughness={0.4} metalness={0.5} />
              </mesh>
              <mesh position={[0, -0.06, 0]}>
                <coneGeometry args={[0.05, 0.2, 8]} />
                <meshStandardMaterial color="#c9a24a" roughness={0.45} metalness={0.45} />
              </mesh>
            </group>
          </group>
        );
      })}
    </group>
  );
}

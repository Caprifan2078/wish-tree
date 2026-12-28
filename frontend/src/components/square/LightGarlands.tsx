import { useMemo } from 'react';
import * as THREE from 'three';
import { glowTexture } from '../scene/glowTexture';

export function LightGarlands() {
  const swags = useMemo(
    () => [
      [
        new THREE.Vector3(-9.2, 7.4, -5.2),
        new THREE.Vector3(-4.6, 6.4, -4.6),
        new THREE.Vector3(0, 6.1, -4.4),
        new THREE.Vector3(4.6, 6.4, -4.6),
        new THREE.Vector3(9.2, 7.4, -5.2),
      ],
      [
        new THREE.Vector3(-8.8, 5.2, -3.4),
        new THREE.Vector3(-4.4, 4.6, -3.2),
        new THREE.Vector3(0, 4.4, -3.4),
        new THREE.Vector3(4.4, 4.6, -3.2),
        new THREE.Vector3(8.8, 5.2, -3.4),
      ],
    ],
    [],
  );
  const colors = ['#ffd27a', '#ff8b8b', '#8fe4ff', '#b6ff9e', '#ff9ee0'];
  return (
    <group>
      {swags.map((points, si) => {
        const curve = new THREE.CatmullRomCurve3(points);
        const bulbCount = 22;
        return (
          <group key={si}>
            <mesh>
              <tubeGeometry args={[curve, 48, 0.03, 6, false]} />
              <meshStandardMaterial color="#2b1c12" roughness={0.8} />
            </mesh>
            {Array.from({ length: bulbCount }, (_, i) => {
              const t = (i + 0.5) / bulbCount;
              const p = curve.getPoint(t);
              const color = colors[(i + si * 2) % colors.length];
              return (
                <group key={i}>
                  <mesh position={[p.x, p.y - 0.13, p.z]}>
                    <sphereGeometry args={[0.075, 10, 8]} />
                    <meshBasicMaterial color={color} toneMapped={false} />
                  </mesh>
                  <sprite position={[p.x, p.y - 0.13, p.z + 0.02]} scale={[0.55, 0.55, 1]}>
                    <spriteMaterial
                      map={glowTexture()}
                      color={color}
                      transparent
                      opacity={0.55}
                      blending={THREE.AdditiveBlending}
                      depthWrite={false}
                      toneMapped={false}
                    />
                  </sprite>
                </group>
              );
            })}
          </group>
        );
      })}
    </group>
  );
}

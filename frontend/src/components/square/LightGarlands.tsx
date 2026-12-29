import { useMemo } from 'react';
import * as THREE from 'three';
import { glowTexture } from '../scene/glowTexture';
import { GarlandMount, type GarlandAnchor } from './GarlandMount';

const COLORS = ['#ffd27a', '#ff8b8b', '#8fe4ff', '#b6ff9e', '#ff9ee0'];
const BULB_COUNT = 22;
const WIRE_COLOR = '#2b1c12';

type GarlandSpan = {
  start: GarlandAnchor;
  end: GarlandAnchor;
  sag: number;
};

export function LightGarlands({ spans }: { spans: GarlandSpan[] }) {
  const garlands = useMemo(
    () => spans.map(({ start, end, sag }, spanIndex) => {
      const control = start.cableEnd.clone().lerp(end.cableEnd, 0.5);
      control.y -= 2 * sag;
      const curve = new THREE.QuadraticBezierCurve3(start.cableEnd, control, end.cableEnd);
      const bulbs = Array.from({ length: BULB_COUNT }, (_, i) => ({
        point: curve.getPointAt((i + 0.5) / BULB_COUNT),
        color: COLORS[(i + spanIndex * 2) % COLORS.length],
      }));
      return { start, end, curve, bulbs };
    }),
    [spans],
  );

  return (
    <group>
      {garlands.map(({ start, end, curve, bulbs }, spanIndex) => (
        <group key={spanIndex}>
          <GarlandMount anchor={start} />
          <GarlandMount anchor={end} />
          <mesh>
            <tubeGeometry args={[curve, 48, 0.03, 6, false]} />
            <meshStandardMaterial color={WIRE_COLOR} roughness={0.8} />
          </mesh>
          {bulbs.map(({ point, color }, i) => (
            <group key={i} position={point}>
              <mesh position={[0, -0.035, 0]}>
                <cylinderGeometry args={[0.036, 0.04, 0.07, 8]} />
                <meshStandardMaterial color={WIRE_COLOR} roughness={0.8} />
              </mesh>
              <mesh position={[0, -0.13, 0]}>
                <sphereGeometry args={[0.075, 10, 8]} />
                <meshBasicMaterial color={color} toneMapped={false} />
              </mesh>
              <sprite position={[0, -0.13, 0.02]} scale={[0.55, 0.55, 1]}>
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
          ))}
        </group>
      ))}
    </group>
  );
}

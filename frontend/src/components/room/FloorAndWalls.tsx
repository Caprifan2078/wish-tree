import { useMemo } from 'react';
import * as THREE from 'three';
import { getRugTexture, getWoodWallTexture } from './textures';

export const ROOM_RUG_TOP = 0.022;

export function FloorAndWalls() {
  const wallTexture = useMemo(getWoodWallTexture, []);
  const rugTexture = useMemo(getRugTexture, []);
  const columns = useMemo(() => {
    const list: Array<{ x: number; color: string }> = [];
    const colors = ['#4b2e1b', '#553522', '#432917', '#5a3a25', '#4e311d'];
    const count = 10;
    for (let i = 0; i < count; i++) {
      list.push({ x: -7.65 + i * 1.7, color: colors[i % colors.length] });
    }
    return list;
  }, []);

  return (
    <group>
      {/* plank floor */}
      {columns.map((col, i) => (
        <mesh key={i} position={[col.x, -0.05, -0.8]}>
          <boxGeometry args={[1.66, 0.1, 12.8]} />
          <meshStandardMaterial color={col.color} roughness={0.62} metalness={0.04} />
        </mesh>
      ))}
      {/* rug under the main tree */}
      <mesh rotation-x={-Math.PI / 2} position={[0, ROOM_RUG_TOP, 0]}>
        <circleGeometry args={[3.35, 64]} />
        <meshStandardMaterial map={rugTexture} roughness={0.9} />
      </mesh>
      {/* back wall */}
      <mesh position={[0, 4.7, -7.15]}>
        <boxGeometry args={[17.8, 9.4, 0.3]} />
        <meshStandardMaterial map={wallTexture} roughness={0.82} />
      </mesh>
      {/* side walls */}
      {[-8.85, 8.85].map((x, i) => (
        <mesh key={i} position={[x, 4.7, -1.2]}>
          <boxGeometry args={[0.3, 9.4, 12.2]} />
          <meshStandardMaterial map={wallTexture} roughness={0.82} />
        </mesh>
      ))}
      {/* ceiling + beams */}
      <mesh position={[0, 9.35, -1.0]}>
        <boxGeometry args={[17.8, 0.25, 12.2]} />
        <meshStandardMaterial color="#2a180c" roughness={0.9} />
      </mesh>
      {[-6.5, -3.25, 0, 3.25, 6.5].map((x) => (
        <mesh key={x} position={[x, 9.12, -1.0]}>
          <boxGeometry args={[0.3, 0.32, 12.2]} />
          <meshStandardMaterial color="#321d0e" roughness={0.85} />
        </mesh>
      ))}
      <mesh position={[0, 9.12, -4.4]}>
        <boxGeometry args={[17.6, 0.3, 0.3]} />
        <meshStandardMaterial color="#321d0e" roughness={0.85} />
      </mesh>
      {/* wall pilasters */}
      {[-7.9, -2.2, 2.2, 7.9].map((x) => (
        <mesh key={x} position={[x, 4.65, -6.92]}>
          <boxGeometry args={[0.32, 9.3, 0.18]} />
          <meshStandardMaterial color="#2c190d" roughness={0.85} />
        </mesh>
      ))}
      {/* baseboards */}
      <mesh position={[0, 0.2, -6.92]}>
        <boxGeometry args={[17.6, 0.4, 0.16]} />
        <meshStandardMaterial color="#2a170c" roughness={0.8} />
      </mesh>
      {/* wall rail */}
      <mesh position={[0, 3.3, -6.95]}>
        <boxGeometry args={[17.6, 0.16, 0.12]} />
        <meshStandardMaterial color="#2f1b0e" roughness={0.8} />
      </mesh>
      {/* garland swags along the top of the back wall */}
      {[-5.2, 0, 5.2].map((cx, idx) => {
        const pts: THREE.Vector3[] = [];
        for (let i = 0; i <= 12; i++) {
          const t = i / 12;
          const x = cx - 2.4 + t * 4.8;
          const y = 8.45 - Math.sin(t * Math.PI) * 0.55;
          pts.push(new THREE.Vector3(x, y, -6.8));
        }
        const curve = new THREE.CatmullRomCurve3(pts);
        return (
          <group key={idx}>
            <mesh>
              <tubeGeometry args={[curve, 24, 0.11, 8, false]} />
              <meshStandardMaterial color="#164530" roughness={0.85} />
            </mesh>
            {[0.2, 0.4, 0.6, 0.8].map((t, i) => {
              const p = curve.getPoint(t);
              return (
                <mesh key={i} position={[p.x, p.y - 0.14, p.z + 0.06]}>
                  <sphereGeometry args={[0.075, 10, 10]} />
                  <meshStandardMaterial
                    color={['#d93c45', '#f6c453', '#3cb8e6'][(i + idx) % 3]}
                    roughness={0.25}
                    metalness={0.4}
                    emissive={['#d93c45', '#f6c453', '#3cb8e6'][(i + idx) % 3]}
                    emissiveIntensity={0.32}
                  />
                </mesh>
              );
            })}
          </group>
        );
      })}
    </group>
  );
}

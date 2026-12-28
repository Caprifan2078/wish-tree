import { treeSurfaceRadius } from './treeProfile';

const DECOR_ORNAMENTS = [
  { y: 1.3, angle: 0.45, color: '#e7575d', size: 0.11 },
  { y: 1.45, angle: 2.3, color: '#f6c453', size: 0.1 },
  { y: 1.8, angle: 4.4, color: '#8fd8ff', size: 0.1 },
  { y: 2.05, angle: 5.6, color: '#e7575d', size: 0.105 },
  { y: 2.35, angle: 1.5, color: '#f6c453', size: 0.095 },
  { y: 2.7, angle: 3.5, color: '#dfe9ff', size: 0.09 },
  { y: 2.9, angle: 0.2, color: '#e7575d', size: 0.095 },
  { y: 3.35, angle: 2.75, color: '#f6c453', size: 0.085 },
  { y: 3.55, angle: 5.1, color: '#8fd8ff', size: 0.085 },
  { y: 3.95, angle: 1.1, color: '#e7575d', size: 0.085 },
  { y: 4.4, angle: 3.9, color: '#f6c453', size: 0.075 },
  { y: 4.85, angle: 0.8, color: '#dfe9ff', size: 0.075 },
  { y: 5.25, angle: 2.9, color: '#e7575d', size: 0.07 },
  { y: 5.8, angle: 5.3, color: '#f6c453', size: 0.065 },
  { y: 6.15, angle: 1.7, color: '#8fd8ff', size: 0.06 },
];

export function StaticDecorations() {
  return (
    <group>
      {DECOR_ORNAMENTS.map((d, i) => {
        const r = treeSurfaceRadius(Math.max(1.35, d.y)) + 0.2;
        return (
          <group key={i} position={[Math.cos(d.angle) * r, d.y, Math.sin(d.angle) * r]}>
            <mesh>
              <sphereGeometry args={[d.size, 16, 16]} />
              <meshStandardMaterial
                color={d.color}
                roughness={0.2}
                metalness={0.45}
                emissive={d.color}
                emissiveIntensity={0.22}
              />
            </mesh>
            <mesh position={[0, d.size + 0.03, 0]}>
              <cylinderGeometry args={[d.size * 0.35, d.size * 0.42, 0.04, 8]} />
              <meshStandardMaterial color="#f6c453" metalness={0.85} roughness={0.3} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

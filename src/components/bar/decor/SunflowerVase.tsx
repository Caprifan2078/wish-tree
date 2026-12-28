export function SunflowerVase({ x, y, z }: { x: number; y: number; z: number }) {
  const heads: Array<[number, number, number]> = [
    [-0.22, 0.72, 0.02],
    [0.05, 0.9, 0.0],
    [0.26, 0.68, 0.05],
  ];
  return (
    <group position={[x, y, z]}>
      <mesh position={[0, 0.14, 0]}>
        <cylinderGeometry args={[0.085, 0.12, 0.28, 12]} />
        <meshStandardMaterial color="#4f6678" roughness={0.22} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.29, 0]}>
        <cylinderGeometry args={[0.1, 0.085, 0.05, 12]} />
        <meshStandardMaterial color="#6f8798" roughness={0.2} metalness={0.15} />
      </mesh>
      {heads.map(([dx, dy, dz], i) => {
        const len = Math.hypot(dx, dy - 0.2);
        const ang = Math.atan2(dx, dy - 0.2);
        return (
          <group key={i}>
            <mesh position={[dx / 2, 0.2 + (dy - 0.2) / 2, dz / 2]} rotation-z={-ang}>
              <cylinderGeometry args={[0.016, 0.018, len, 6]} />
              <meshStandardMaterial color="#3c6b34" roughness={0.7} />
            </mesh>
            <group position={[dx, dy, dz]}>
              <mesh>
                <sphereGeometry args={[0.095, 12, 10]} />
                <meshStandardMaterial color="#4a2b13" roughness={0.85} />
              </mesh>
              {Array.from({ length: 11 }, (_, p) => {
                const a = (p / 11) * Math.PI * 2;
                return (
                  <mesh
                    key={p}
                    position={[Math.cos(a) * 0.135, Math.sin(a) * 0.135, -0.005]}
                    rotation-z={a}
                    scale={[1, 0.42, 0.35]}
                  >
                    <sphereGeometry args={[0.075, 8, 6]} />
                    <meshStandardMaterial color={p % 2 ? '#f3c53d' : '#e8b12e'} roughness={0.62} />
                  </mesh>
                );
              })}
            </group>
          </group>
        );
      })}
    </group>
  );
}

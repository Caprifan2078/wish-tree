function SnowPine({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.18, 0.25, 1.1, 10]} />
        <meshStandardMaterial color="#3a2514" roughness={0.9} />
      </mesh>
      {[
        [1.2, 1.6, 1.0],
        [2.1, 1.35, 0.82],
        [2.9, 1.05, 0.62],
      ].map(([y, r, h], i) => (
        <group key={i}>
          <mesh position={[0, y + h / 2, 0]}>
            <coneGeometry args={[r, h, 10]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#174b38' : '#1d5a44'} roughness={0.88} />
          </mesh>
          <mesh position={[0, y + h * 0.62, 0]}>
            <coneGeometry args={[r * 0.72, h * 0.6, 10]} />
            <meshStandardMaterial color="#dbe7f6" roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Barrel({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[0.32, 0.35, 0.9, 16]} />
        <meshStandardMaterial color="#6a4526" roughness={0.82} />
      </mesh>
      {[0.18, 0.45, 0.72].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <cylinderGeometry args={[0.365, 0.365, 0.06, 20]} />
          <meshStandardMaterial color="#3a3a42" metalness={0.7} roughness={0.45} />
        </mesh>
      ))}
      <mesh position={[0, 0.92, 0]}>
        <cylinderGeometry args={[0.3, 0.32, 0.08, 16]} />
        <meshStandardMaterial color="#e2ecf9" roughness={0.9} />
      </mesh>
    </group>
  );
}

function Crate({ position, size = 0.6, rotationY = 0 }: { position: [number, number, number]; size?: number; rotationY?: number }) {
  return (
    <group position={position} rotation-y={rotationY}>
      <mesh position={[0, size / 2, 0]}>
        <boxGeometry args={[size, size, size]} />
        <meshStandardMaterial color="#7a5632" roughness={0.85} />
      </mesh>
      <mesh position={[0, size + 0.03, 0]}>
        <boxGeometry args={[size * 0.95, 0.07, size * 0.95]} />
        <meshStandardMaterial color="#e2ecf9" roughness={0.9} />
      </mesh>
      {[-0.3, 0.3].map((k) => (
        <mesh key={k} position={[0, size / 2, k * size]}>
          <boxGeometry args={[size + 0.02, 0.08, 0.06]} />
          <meshStandardMaterial color="#4c311a" roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

export function SquareProps() {
  return (
    <group>
      <Barrel position={[-9.15, 0, -0.2]} scale={1.0} />
      <Barrel position={[-9.55, 0, -0.85]} scale={0.86} />
      <Crate position={[-8.75, 0, 0.45]} size={0.62} rotationY={0.35} />
      <Barrel position={[8.1, 0, 0.5]} />
      <Crate position={[7.5, 0, 0.95]} size={0.55} rotationY={-0.3} />
      <Crate position={[8.75, 0, 0.35]} size={0.48} rotationY={0.5} />
      <SnowPine position={[-15.3, 0, 2.2]} scale={1.25} />
      <SnowPine position={[15.4, 0, 2.1]} scale={1.15} />
      <SnowPine position={[-15.8, 0, -10.6]} scale={1.55} />
      <SnowPine position={[16.0, 0, -10.5]} scale={1.45} />
    </group>
  );
}

export function NBottle({
  x,
  y,
  z,
  color,
  h = 0.3,
  r = 0.05,
}: {
  x: number;
  y: number;
  z: number;
  color: string;
  h?: number;
  r?: number;
}) {
  return (
    <group position={[x, y, z]}>
      <mesh position={[0, h * 0.38, 0]}>
        <cylinderGeometry args={[r, r * 1.04, h * 0.76, 10]} />
        <meshStandardMaterial color={color} roughness={0.14} metalness={0.18} emissive={color} emissiveIntensity={0.1} />
      </mesh>
      <mesh position={[0, h * 0.8, 0]}>
        <cylinderGeometry args={[r * 0.34, r * 0.8, h * 0.2, 10]} />
        <meshStandardMaterial color={color} roughness={0.14} metalness={0.18} />
      </mesh>
      <mesh position={[0, h * 0.94, 0]}>
        <cylinderGeometry args={[r * 0.3, r * 0.3, h * 0.12, 8]} />
        <meshStandardMaterial color="#2a2018" roughness={0.5} />
      </mesh>
      <mesh position={[0, h * 0.42, r * 0.98]}>
        <planeGeometry args={[r * 1.2, h * 0.24]} />
        <meshBasicMaterial color="#e8dcc0" toneMapped={false} />
      </mesh>
    </group>
  );
}

export function NTeapot({
  x,
  y,
  z,
  color,
  scale = 1,
}: {
  x: number;
  y: number;
  z: number;
  color: string;
  scale?: number;
}) {
  return (
    <group position={[x, y, z]} scale={scale}>
      <mesh position={[0, 0.13, 0]} scale={[1, 0.86, 1]}>
        <sphereGeometry args={[0.125, 16, 12]} />
        <meshStandardMaterial color={color} roughness={0.22} metalness={0.3} />
      </mesh>
      <mesh position={[-0.135, 0.17, 0]} rotation-z={0.85}>
        <cylinderGeometry args={[0.016, 0.034, 0.16, 8]} />
        <meshStandardMaterial color={color} roughness={0.22} metalness={0.3} />
      </mesh>
      <mesh position={[0.125, 0.14, 0]} rotation-z={-0.25}>
        <torusGeometry args={[0.066, 0.016, 6, 12, Math.PI * 1.35]} />
        <meshStandardMaterial color={color} roughness={0.22} metalness={0.3} />
      </mesh>
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.046, 0.078, 0.036, 12]} />
        <meshStandardMaterial color={color} roughness={0.22} metalness={0.3} />
      </mesh>
      <mesh position={[0, 0.288, 0]}>
        <sphereGeometry args={[0.026, 8, 6]} />
        <meshStandardMaterial color={color} roughness={0.22} metalness={0.3} />
      </mesh>
      <mesh position={[0, 0.135, 0]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.119, 0.008, 6, 22]} />
        <meshStandardMaterial color="#e6d8b8" roughness={0.4} metalness={0.3} />
      </mesh>
    </group>
  );
}

export function NMug({
  x,
  y,
  z,
  rotY = 0,
  color = '#e3d6ba',
}: {
  x: number;
  y: number;
  z: number;
  rotY?: number;
  color?: string;
}) {
  return (
    <group position={[x, y, z]} rotation-y={rotY}>
      <mesh position={[0, 0.085, 0]}>
        <cylinderGeometry args={[0.052, 0.046, 0.17, 14]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.172, 0]}>
        <cylinderGeometry args={[0.05, 0.052, 0.02, 14]} />
        <meshStandardMaterial color="#f3ead2" roughness={0.6} />
      </mesh>
      <mesh position={[0.065, 0.09, 0]} rotation-z={Math.PI / 2}>
        <torusGeometry args={[0.045, 0.012, 6, 12]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>
    </group>
  );
}

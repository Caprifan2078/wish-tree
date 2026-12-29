export function DoorCanopy({ compact }: { compact: boolean }) {
  return (
    <group scale-x={compact ? 0.8 : 1} scale-z={compact ? 0.85 : 1} position-z={compact ? -0.05 : 0}>
      {[-0.44, 0.44].map((x) => (
        <mesh key={x} position={[x, 0.78, 0.16]}>
          <boxGeometry args={[0.07, 0.07, 0.44]} />
          <meshStandardMaterial color="#3a2111" roughness={0.8} />
        </mesh>
      ))}
      <mesh position={[0, 0.86, 0.3]} rotation-x={0.34}>
        <boxGeometry args={[1.16, 0.07, 0.66]} />
        <meshStandardMaterial color="#5a2a22" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.905, 0.3]} rotation-x={0.34}>
        <boxGeometry args={[1.18, 0.045, 0.68]} />
        <meshStandardMaterial color="#e4eefb" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.8, 0.63]} rotation-x={0.34}>
        <boxGeometry args={[1.16, 0.09, 0.03]} />
        <meshStandardMaterial color="#3a2111" roughness={0.8} />
      </mesh>
    </group>
  );
}

export function Wreath() {
  return (
    <group position={[-8.64, 5.8, -1.2]} rotation-y={Math.PI / 2}>
      <mesh>
        <torusGeometry args={[0.5, 0.14, 12, 36]} />
        <meshStandardMaterial color="#154b33" roughness={0.82} />
      </mesh>
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0.12]}>
            <sphereGeometry args={[0.06, 9, 9]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? '#d93c45' : '#f6c453'}
              roughness={0.25}
              metalness={0.4}
              emissive={i % 2 === 0 ? '#d93c45' : '#f6c453'}
              emissiveIntensity={0.3}
            />
          </mesh>
        );
      })}
      <mesh position={[0, -0.5, 0.15]} rotation-z={Math.PI / 4}>
        <boxGeometry args={[0.26, 0.26, 0.08]} />
        <meshStandardMaterial color="#c9283a" roughness={0.55} />
      </mesh>
      <mesh position={[0, -0.5, 0.15]} rotation-z={-Math.PI / 4}>
        <boxGeometry args={[0.26, 0.26, 0.08]} />
        <meshStandardMaterial color="#c9283a" roughness={0.55} />
      </mesh>
    </group>
  );
}

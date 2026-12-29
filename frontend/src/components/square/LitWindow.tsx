export function LitWindow({ position, w = 0.62, h = 0.8 }: { position: [number, number, number]; w?: number; h?: number }) {
  return (
    <group position={position}>
      <mesh position={[0, 0, 0.025]}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial color="#ffd27a" toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, 0.052]}>
        <boxGeometry args={[0.05, h, 0.04]} />
        <meshStandardMaterial color="#2c1a0e" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0, 0.052]}>
        <boxGeometry args={[w, 0.05, 0.04]} />
        <meshStandardMaterial color="#2c1a0e" roughness={0.7} />
      </mesh>
      {[
        [0, h / 2 + 0.04, w + 0.16, 0.1],
        [0, -h / 2 - 0.04, w + 0.16, 0.1],
        [-w / 2 - 0.04, 0, 0.1, h + 0.16],
        [w / 2 + 0.04, 0, 0.1, h + 0.16],
      ].map(([x, y, bw, bh], i) => (
        <mesh key={i} position={[x, y, 0.06]}>
          <boxGeometry args={[bw, bh, 0.09]} />
          <meshStandardMaterial color="#3a2212" roughness={0.7} />
        </mesh>
      ))}
      <mesh position={[0, -h / 2 - 0.1, 0.14]}>
        <boxGeometry args={[w + 0.24, 0.07, 0.2]} />
        <meshStandardMaterial color="#e7f0fb" roughness={0.9} />
      </mesh>
    </group>
  );
}

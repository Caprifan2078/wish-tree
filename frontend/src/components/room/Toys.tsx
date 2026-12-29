import { ROOM_RUG_TOP } from './FloorAndWalls';

export function Nutcracker({ position, rotationY = 0 }: { position: [number, number, number]; rotationY?: number }) {
  return (
    <group position={position} rotation-y={rotationY} scale={1.15}>
      <mesh position={[0, 0.08, 0]}>
        <boxGeometry args={[0.13, 0.16, 0.11]} />
        <meshStandardMaterial color="#1e2b52" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.27, 0]}>
        <cylinderGeometry args={[0.1, 0.12, 0.24, 12]} />
        <meshStandardMaterial color="#b32c38" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.28, 0.06]}>
        <boxGeometry args={[0.11, 0.16, 0.1]} />
        <meshStandardMaterial color="#e0b24c" metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.45, 0]}>
        <sphereGeometry args={[0.1, 14, 12]} />
        <meshStandardMaterial color="#f1c9a5" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.45, 0.09]}>
        <sphereGeometry args={[0.034, 8, 8]} />
        <meshStandardMaterial color="#d33a45" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.57, 0]}>
        <cylinderGeometry args={[0.075, 0.095, 0.18, 12]} />
        <meshStandardMaterial color="#151a35" roughness={0.6} />
      </mesh>
      <mesh position={[0.13, 0.34, 0]} rotation-z={-0.5}>
        <boxGeometry args={[0.045, 0.22, 0.045]} />
        <meshStandardMaterial color="#b32c38" roughness={0.6} />
      </mesh>
      <mesh position={[-0.13, 0.34, 0]} rotation-z={0.5}>
        <boxGeometry args={[0.045, 0.22, 0.045]} />
        <meshStandardMaterial color="#b32c38" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.68, 0]}>
        <sphereGeometry args={[0.035, 8, 8]} />
        <meshStandardMaterial color="#f6c453" metalness={0.9} roughness={0.25} />
      </mesh>
    </group>
  );
}

export function ToyTrain({ position, rotationY }: { position: [number, number, number]; rotationY: number }) {
  return (
    <group position={position} rotation-y={rotationY} scale={1.05}>
      {/* engine */}
      <mesh position={[0, 0.145, 0]}>
        <boxGeometry args={[0.36, 0.16, 0.18]} />
        <meshStandardMaterial color="#1f5c9e" roughness={0.45} metalness={0.25} />
      </mesh>
      <mesh position={[-0.09, 0.285, 0]}>
        <boxGeometry args={[0.17, 0.17, 0.17]} />
        <meshStandardMaterial color="#b32c38" roughness={0.45} />
      </mesh>
      <mesh position={[0.11, 0.285, 0]}>
        <cylinderGeometry args={[0.04, 0.05, 0.16, 10]} />
        <meshStandardMaterial color="#e2b04a" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* wagon with gift */}
      <mesh position={[0.42, 0.125, 0]}>
        <boxGeometry args={[0.28, 0.12, 0.17]} />
        <meshStandardMaterial color="#1f7a5a" roughness={0.5} />
      </mesh>
      <mesh position={[0.42, 0.185, 0.08]}>
        <cylinderGeometry args={[0.12, 0.12, 0.03, 16]} />
        <meshStandardMaterial color="#e2b04a" metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[0.42, 0.235, 0]}>
        <boxGeometry args={[0.14, 0.12, 0.14]} />
        <meshStandardMaterial color="#c73d49" roughness={0.5} />
      </mesh>
      {[
        [-0.12, 0.055],
        [0.1, 0.055],
        [0.34, 0.04],
        [0.5, 0.04],
      ].map(([x, radius]) =>
        [-0.09, 0.09].map((z) => (
          <mesh key={`${x}-${z}`} position={[x, radius, z]} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[radius, radius, 0.035, 12]} />
            <meshStandardMaterial color="#e2b04a" metalness={0.6} roughness={0.35} />
          </mesh>
        )),
      )}
    </group>
  );
}

export function ToyDoll({ position, color }: { position: [number, number, number]; color: string }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.11, 0]}>
        <sphereGeometry args={[0.11, 14, 12]} />
        <meshStandardMaterial color={color} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.2, 0]}>
        <sphereGeometry args={[0.075, 14, 12]} />
        <meshStandardMaterial color="#f2d2b6" roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.27, 0]}>
        <sphereGeometry args={[0.075, 12, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#e2b04a" roughness={0.5} metalness={0.3} />
      </mesh>
    </group>
  );
}

export function MiniGift({
  position,
  size,
  color,
  ribbon,
  rotationY = 0,
}: {
  position: [number, number, number];
  size: [number, number, number];
  color: string;
  ribbon: string;
  rotationY?: number;
}) {
  const [w, h, d] = size;
  return (
    <group position={position} rotation-y={rotationY}>
      <mesh position={[0, h / 2, 0]}>
        <boxGeometry args={size} />
        <meshStandardMaterial color={color} roughness={0.55} metalness={0.1} />
      </mesh>
      <mesh position={[0, (h + 0.006) / 2, 0]}>
        <boxGeometry args={[w * 0.18, h + 0.006, d + 0.012]} />
        <meshStandardMaterial color={ribbon} roughness={0.3} metalness={0.7} />
      </mesh>
      <mesh position={[0, (h + 0.006) / 2, 0]}>
        <boxGeometry args={[w + 0.012, h + 0.006, d * 0.18]} />
        <meshStandardMaterial color={ribbon} roughness={0.3} metalness={0.7} />
      </mesh>
    </group>
  );
}

export function FloorToys() {
  return (
    <group>
      <ToyTrain position={[-2.82, ROOM_RUG_TOP, 1.35]} rotationY={0.85} />
      <ToyDoll position={[-2.35, ROOM_RUG_TOP, 2.05]} color="#c73d49" />
      <ToyDoll position={[-1.95, ROOM_RUG_TOP, 2.2]} color="#1f6a4b" />
      <MiniGift
        position={[-4.15, 0, -1.35]}
        size={[0.42, 0.36, 0.42]}
        color="#5b4aa8"
        ribbon="#f6c453"
        rotationY={0.4}
      />
      <MiniGift
        position={[-3.72, 0, -0.75]}
        size={[0.32, 0.28, 0.32]}
        color="#b9313f"
        ribbon="#f3d9a4"
        rotationY={-0.35}
      />
    </group>
  );
}

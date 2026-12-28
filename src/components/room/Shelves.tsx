import { useMemo } from 'react';
import { MiniGift, Nutcracker, ToyDoll, ToyTrain } from './Toys';

export function SideShelf() {
  // Wooden display shelves moved from the right wall to the back wall next to the window.
  const shelfY = [2.6, 4.2, 5.8];
  const cx = -1.9;
  const z = -6.78;
  const len = 2.4;
  return (
    <group>
      {shelfY.map((y) => (
        <group key={y}>
          <mesh position={[cx, y, z]}>
            <boxGeometry args={[len, 0.12, 0.5]} />
            <meshStandardMaterial color="#4a2c18" roughness={0.6} />
          </mesh>
          {[-0.92, 0.92].map((dx) => (
            <mesh key={dx} position={[cx + dx, y - 0.24, z - 0.16]}>
              <boxGeometry args={[0.13, 0.4, 0.16]} />
              <meshStandardMaterial color="#2f1a0d" roughness={0.7} />
            </mesh>
          ))}
        </group>
      ))}
      {/* toys on shelves, facing into the room */}
      <Nutcracker position={[cx - 0.82, 2.66, z + 0.04]} />
      <ToyTrain position={[cx - 0.1, 4.26, z + 0.02]} rotationY={0} />
      <ToyDoll position={[cx + 0.55, 4.26, z + 0.04]} color="#b32c38" />
      <ToyDoll position={[cx + 0.86, 4.26, z + 0.04]} color="#1f6a4b" />
      <mesh position={[cx - 0.72, 5.92, z + 0.02]}>
        <boxGeometry args={[0.3, 0.3, 0.3]} />
        <meshStandardMaterial color="#c73d49" roughness={0.5} />
      </mesh>
      <mesh position={[cx - 0.72, 5.92, z + 0.02]}>
        <boxGeometry args={[0.32, 0.07, 0.32]} />
        <meshStandardMaterial color="#f6c453" metalness={0.7} roughness={0.3} />
      </mesh>
      <ToyDoll position={[cx + 0.02, 5.86, z + 0.04]} color="#3d6bb5" />
      <Nutcracker position={[cx + 0.72, 5.66, z + 0.04]} />
    </group>
  );
}

export function BackShelf() {
  return (
    <group position={[7.28, 0, -6.52]}>
      {[-0.98, 0.98].map((x) => (
        <mesh key={x} position={[x, 3.1, 0]}>
          <boxGeometry args={[0.14, 5.5, 0.46]} />
          <meshStandardMaterial color="#3c2211" roughness={0.65} />
        </mesh>
      ))}
      {[2.25, 3.7, 5.15].map((y) => (
        <mesh key={y} position={[0, y, 0.02]}>
          <boxGeometry args={[2.1, 0.12, 0.5]} />
          <meshStandardMaterial color="#4b2c18" roughness={0.6} />
        </mesh>
      ))}
      <mesh position={[0, 5.75, 0.03]}>
        <boxGeometry args={[2.26, 0.16, 0.56]} />
        <meshStandardMaterial color="#321b0e" roughness={0.65} />
      </mesh>
      <Nutcracker position={[-0.58, 2.32, 0.04]} rotationY={0.12} />
      <ToyDoll position={[0.02, 2.3, 0.06]} color="#c73d49" />
      <ToyDoll position={[0.38, 2.3, 0.06]} color="#1f6a4b" />
      <MiniGift
        position={[0.68, 2.43, 0.03]}
        size={[0.28, 0.26, 0.28]}
        color="#5b4aa8"
        ribbon="#f6c453"
        rotationY={0.3}
      />
      <ToyTrain position={[0.08, 3.78, 0.03]} rotationY={0.02} />
      <Nutcracker position={[-0.62, 5.22, 0.04]} rotationY={-0.08} />
      <ToyDoll position={[0.05, 5.22, 0.06]} color="#3d6bb5" />
      <MiniGift
        position={[0.62, 5.35, 0.02]}
        size={[0.3, 0.28, 0.3]}
        color="#b9313f"
        ribbon="#f6c453"
        rotationY={-0.25}
      />
    </group>
  );
}

export function Bookcase() {
  const books = useMemo(() => {
    const rnd = (() => {
      let seed = 1977;
      return () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };
    })();
    const colors = ['#8f2430', '#1f5a46', '#b8863b', '#2f4a78', '#6a3f7a', '#c9b28a', '#7a2d1f', '#356b6b'];
    const shelves = [0.56, 1.62, 2.68, 3.74, 4.8];
    const rows: Array<{ x: number; y: number; w: number; h: number; d: number; color: string; rot: number }> = [];
    shelves.forEach((sy, si) => {
      let x = -0.82;
      while (x < 0.75) {
        if (si === 2 && x > -0.2 && x < 0.32) {
          x += 0.5;
          continue;
        }
        const w = 0.07 + rnd() * 0.06;
        const h = 0.36 + rnd() * 0.16;
        rows.push({
          x: x + w / 2,
          y: sy + h / 2,
          w,
          h,
          d: 0.24 + rnd() * 0.06,
          color: colors[Math.floor(rnd() * colors.length)],
          rot: rnd() < 0.15 ? (rnd() - 0.5) * 0.2 : 0,
        });
        x += w + 0.012;
      }
    });
    return rows;
  }, []);

  return (
    <group position={[-7.42, 0, -6.62]}>
      <mesh position={[0, 2.75, -0.16]}>
        <boxGeometry args={[1.94, 5.35, 0.08]} />
        <meshStandardMaterial color="#2f1a0d" roughness={0.8} />
      </mesh>
      {[-0.97, 0.97].map((x) => (
        <mesh key={x} position={[x, 2.75, 0.04]}>
          <boxGeometry args={[0.14, 5.5, 0.52]} />
          <meshStandardMaterial color="#3f2311" roughness={0.7} />
        </mesh>
      ))}
      {[0.3, 1.36, 2.42, 3.48, 4.54, 5.42].map((y) => (
        <mesh key={y} position={[0, y, 0.04]}>
          <boxGeometry args={[2.08, 0.13, 0.55]} />
          <meshStandardMaterial color="#4a2b16" roughness={0.62} />
        </mesh>
      ))}
      <mesh position={[0, 5.56, 0.02]}>
        <boxGeometry args={[2.22, 0.18, 0.62]} />
        <meshStandardMaterial color="#321b0d" roughness={0.65} />
      </mesh>
      {books.map((b, i) => (
        <mesh key={i} position={[b.x, b.y, 0.06]} rotation-z={b.rot}>
          <boxGeometry args={[b.w, b.h, b.d]} />
          <meshStandardMaterial color={b.color} roughness={0.75} />
        </mesh>
      ))}
      {/* toy / keepsake in the middle shelf */}
      <MiniGift
        position={[0.05, 2.68, 0.07]}
        size={[0.34, 0.3, 0.3]}
        color="#b9313f"
        ribbon="#f6c453"
        rotationY={0.2}
      />
      <ToyDoll position={[0.28, 2.58, 0.08]} color="#e2b04a" />
      <mesh position={[-0.62, 5.08, 0.08]}>
        <sphereGeometry args={[0.18, 16, 14]} />
        <meshStandardMaterial color="#2f6f8f" roughness={0.5} />
      </mesh>
      <mesh position={[0.6, 5.06, 0.08]}>
        <cylinderGeometry args={[0.13, 0.13, 0.18, 16]} />
        <meshStandardMaterial color="#d7a13a" roughness={0.45} metalness={0.2} />
      </mesh>
      <pointLight position={[0, 2.8, 0.8]} color="#ffcf8f" intensity={6} distance={6} decay={2} />
    </group>
  );
}

import { useCursor } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { useState } from 'react';
import type { Texture } from 'three';
import { CandleSconce } from './CandleSconce';

/** Framed meetup photo on the right wall. */
export function MeetupPainting({ photo, onOpen }: { photo: Texture; onOpen?: () => void }) {
  const [hovered, setHovered] = useState(false);
  const canvas = useThree((state) => state.gl.domElement);
  useCursor(hovered, 'zoom-in', '', canvas);

  const w = 5.6;
  const h = (w * 3) / 4;
  return (
    <group position={[8.66, 4.65, -3.2]} rotation-y={-Math.PI / 2}>
      <mesh
        position={[0, 0, -0.03]}
        onClick={(event) => {
          event.stopPropagation();
          if (event.delta <= 9) onOpen?.();
        }}
        onPointerOver={(event) => {
          event.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        <boxGeometry args={[w + 0.36, h + 0.36, 0.12]} />
        <meshStandardMaterial color="#2a170d" roughness={0.55} metalness={0.18} />
      </mesh>
      <mesh position={[0, 0, 0.035]}>
        <boxGeometry args={[w + 0.14, h + 0.14, 0.05]} />
        <meshStandardMaterial color="#c79a4b" roughness={0.35} metalness={0.65} />
      </mesh>
      <mesh position={[0, 0, 0.075]}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={photo} toneMapped={false} />
      </mesh>
      <CandleSconce x={-1.22} y={h / 2 + 0.48} />
      <CandleSconce x={1.22} y={h / 2 + 0.48} />
    </group>
  );
}

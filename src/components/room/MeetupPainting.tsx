import { useCursor, useTexture } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { useMemo, useState } from 'react';
import * as THREE from 'three';
import { MEETUP_PHOTO_SRC } from './meetupPhoto';

/** Framed meetup photo on the right wall. */
export function MeetupPainting({ onOpen }: { onOpen?: () => void }) {
  const [hovered, setHovered] = useState(false);
  const canvas = useThree((state) => state.gl.domElement);
  useCursor(hovered, 'zoom-in', '', canvas);

  const loaded = useTexture(MEETUP_PHOTO_SRC);
  const texture = useMemo(() => {
    loaded.colorSpace = THREE.SRGBColorSpace;
    loaded.anisotropy = 8;
    return loaded;
  }, [loaded]);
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
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
      <mesh position={[0, h / 2 + 0.34, 0.24]} rotation-x={0.35}>
        <boxGeometry args={[1.6, 0.08, 0.16]} />
        <meshStandardMaterial color="#d9a441" metalness={0.8} roughness={0.3} />
      </mesh>
      <pointLight position={[0.4, h / 2 + 0.2, 0.75]} color="#ffd9a0" intensity={14} distance={9} decay={2} />
    </group>
  );
}

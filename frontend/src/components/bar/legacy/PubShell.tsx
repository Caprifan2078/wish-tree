import { useTexture } from '@react-three/drei';
import { useMemo } from 'react';
import * as THREE from 'three';
import { canvasTexture } from '../textures/canvasTexture';
import { CeilingDuct, PennantGarland, StringLights, VaultRibs } from './CeilingDecor';
import { brickTexture, drawFloor } from './textures';

function PubShell() {
  const backWall = useTexture('/bar/backwall.webp');
  const barBack = useTexture('/bar/barback.webp');
  const windowsPhoto = useTexture('/bar/windows.webp');
  const leftPhoto = useTexture('/bar/left.webp');
  const floorTex = useMemo(() => canvasTexture('floor', 512, 512, drawFloor, [7, 5]), []);
  const ceilTex = useMemo(() => brickTexture('ceil', 5, 4), []);
  const sideTex = useMemo(() => brickTexture('side', 5, 3), []);
  useMemo(() => {
    for (const t of [backWall, barBack, windowsPhoto, leftPhoto]) {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
    }
  }, [backWall, barBack, windowsPhoto, leftPhoto]);
  return (
    <group>
      {/* worn plank floor */}
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.005, -1.05]}>
        <planeGeometry args={[17.5, 12.3]} />
        <meshStandardMaterial map={floorTex} roughness={0.5} metalness={0.08} />
      </mesh>
      {/* base brick shell (covered by the photo murals where they are placed) */}
      <mesh position={[0, 3.3, -7.28]}>
        <boxGeometry args={[17.8, 6.6, 0.3]} />
        <meshStandardMaterial map={sideTex} color="#7d6a58" roughness={0.93} />
      </mesh>
      {[-8.75, 8.75].map((x) => (
        <mesh key={x} position={[x, 3.3, -1.05]}>
          <boxGeometry args={[0.3, 6.6, 12.6]} />
          <meshStandardMaterial map={sideTex} color="#7d6a58" roughness={0.93} />
        </mesh>
      ))}
      {/* full back wall photo mural: emblem + poster + GARLIC KINGS + bar shelves */}
      <mesh position={[0, 3.3, -7.06]}>
        <planeGeometry args={[17.6, 6.6]} />
        <meshBasicMaterial map={backWall} toneMapped={false} />
      </mesh>
      {/* right wall: two arched windows further in, back-bar shelves closer to the corner */}
      <mesh position={[8.58, 3.3, 1.8]} rotation-y={-Math.PI / 2}>
        <planeGeometry args={[5.41, 6.6]} />
        <meshBasicMaterial map={windowsPhoto} toneMapped={false} />
      </mesh>
      <mesh position={[8.58, 2.2, -4.25]} rotation-y={-Math.PI / 2}>
        <planeGeometry args={[5.8, 2.16]} />
        <meshBasicMaterial map={barBack} toneMapped={false} />
      </mesh>
      {/* left wall: piano and O'Goblin's corner */}
      <mesh position={[-8.58, 2.2, -4.9]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[4.4, 2.7]} />
        <meshBasicMaterial map={leftPhoto} toneMapped={false} />
      </mesh>
      {/* dark roof slab + warm brick vault ceiling */}
      <mesh position={[0, 6.72, -1.05]}>
        <boxGeometry args={[17.8, 0.22, 12.6]} />
        <meshStandardMaterial color="#1a1009" roughness={0.92} />
      </mesh>
      <mesh position={[0, 6.585, -1.05]} rotation-x={Math.PI / 2}>
        <planeGeometry args={[17.2, 12.2]} />
        <meshBasicMaterial map={ceilTex} color="#c79a56" toneMapped={false} />
      </mesh>
      <VaultRibs />
      {[-6.2, -2.6, 1.0, 4.6].map((x) => (
        <mesh key={x} position={[x, 6.47, -1.05]}>
          <boxGeometry args={[0.26, 0.3, 12.6]} />
          <meshStandardMaterial color="#2a180d" roughness={0.84} />
        </mesh>
      ))}
      <CeilingDuct />
      <PennantGarland />
      <StringLights />
    </group>
  );
}

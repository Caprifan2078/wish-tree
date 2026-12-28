import { useMemo } from 'react';
import * as THREE from 'three';
import { nDrawFloor, nDrawVault } from '../textures/architecture';
import { nDrawBrickBumpReal, nDrawBrickReal } from '../textures/brick';
import { canvasTexture, nBumpTex } from '../textures/canvasTexture';
import { nDrawPlanks } from '../textures/wood';

/* ---------------------------- shell ------------------------------- */
export function NPubShellV2() {
  const brickBackMap = canvasTexture('n-brick-back', 1024, 1024, nDrawBrickReal, [7.9, 4.0]);
  const brickBackBump = nBumpTex('brick-back', 1024, 1024, nDrawBrickBumpReal, [7.9, 4.0]);
  const brickSideMap = canvasTexture('n-brick-side', 1024, 1024, nDrawBrickReal, [5.6, 3.1]);
  const brickSideBump = nBumpTex('brick-side', 1024, 1024, nDrawBrickBumpReal, [5.6, 3.1]);
  const vaultTex = useMemo(() => canvasTexture('n-vault', 1536, 768, nDrawVault), []);
  const floorMap = canvasTexture('n-floor', 1024, 1024, nDrawFloor, [10, 3.4]);
  const plankMap = canvasTexture('n-planks', 512, 512, nDrawPlanks, [5, 1]);

  const R = 23.368;
  const yc = -16.718;
  const half = 0.3849;
  const bricks = useMemo(
    () => ({
      back: new THREE.MeshStandardMaterial({ map: brickBackMap, bumpMap: brickBackBump, bumpScale: 0.06, roughness: 0.95, color: '#cfbca9' }),
      side: new THREE.MeshStandardMaterial({ map: brickSideMap, bumpMap: brickSideBump, bumpScale: 0.06, roughness: 0.95, color: '#cfbca9' }),
    }),
    [brickBackMap, brickBackBump, brickSideMap, brickSideBump],
  );

  return (
    <group>
      {/* worn plank floor */}
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.002, -1.1]}>
        <planeGeometry args={[17.6, 12.5]} />
        <meshStandardMaterial map={floorMap} roughness={0.52} metalness={0.04} />
      </mesh>
      {/* back brick wall */}
      <mesh position={[0, 3.35, -7.3]} material={bricks.back}>
        <boxGeometry args={[17.8, 6.7, 0.3]} />
      </mesh>
      {/* side brick walls */}
      {[-8.75, 8.75].map((x) => (
        <mesh key={x} position={[x, 2.56, -1.1]} material={bricks.side}>
          <boxGeometry args={[0.3, 5.12, 12.6]} />
        </mesh>
      ))}
      {/* plank wainscot on the left (picture) wall */}
      <mesh position={[-8.575, 0.72, -1.0]}>
        <boxGeometry args={[0.05, 1.42, 11.9]} />
        <meshStandardMaterial map={plankMap} roughness={0.82} />
      </mesh>
      {/* skirtings */}
      <mesh position={[0, 0.1, -7.08]}>
        <boxGeometry args={[17.4, 0.2, 0.09]} />
        <meshStandardMaterial color="#26170d" roughness={0.62} />
      </mesh>
      {[-8.54, 8.54].map((x) => (
        <mesh key={x} position={[x, 0.1, -1.1]}>
          <boxGeometry args={[0.09, 0.2, 12.3]} />
          <meshStandardMaterial color="#26170d" roughness={0.62} />
        </mesh>
      ))}
      {/* barrel vault */}
      <mesh position={[0, yc, -1.1]} rotation-x={-Math.PI / 2}>
        <cylinderGeometry args={[R, R, 12.6, 44, 1, true, -half, half * 2]} />
        <meshBasicMaterial map={vaultTex} side={THREE.BackSide} toneMapped={false} />
      </mesh>
      {/* masonry arch ribs */}
      {[-5.9, -3.3, -0.7, 1.9, 4.3].map((z) => (
        <mesh key={z} position={[0, yc, z]} rotation-z={Math.PI / 2 - half}>
          <torusGeometry args={[R - 0.05, 0.115, 8, 44, half * 2]} />
          <meshStandardMaterial color="#3d2a1a" roughness={0.86} />
        </mesh>
      ))}
      {/* continuous timber wall plate at the spring line + cove light strips */}
      {[-8.52, 8.52].map((x) => (
        <mesh key={x} position={[x, 4.98, -1.1]}>
          <boxGeometry args={[0.2, 0.24, 12.5]} />
          <meshStandardMaterial color="#2b1a0f" roughness={0.72} />
        </mesh>
      ))}
      {[-8.42, 8.42].map((x) => (
        <mesh key={`glow-${x}`} position={[x, 5.15, -1.1]}>
          <boxGeometry args={[0.06, 0.07, 12.2]} />
          <meshBasicMaterial color="#ffe27a" toneMapped={false} />
        </mesh>
      ))}
      {/* timber posts: back corners */}
      {[[-8.46, -7.02], [8.46, -7.02]].map(([x, z]) => (
        <group key={`${x}-${z}`} position={[x, 0, z]}>
          <mesh position={[0, 2.5, 0]}>
            <boxGeometry args={[0.2, 5.0, 0.22]} />
            <meshStandardMaterial color="#33200f" roughness={0.7} />
          </mesh>
          <mesh position={[0, 4.86, 0]}>
            <boxGeometry args={[0.28, 0.16, 0.3]} />
            <meshStandardMaterial color="#2b1a0d" roughness={0.62} />
          </mesh>
          <mesh position={[0, 0.16, 0]}>
            <boxGeometry args={[0.26, 0.32, 0.28]} />
            <meshStandardMaterial color="#2b1a0d" roughness={0.66} />
          </mesh>
        </group>
      ))}
      {/* spiral air duct + branch */}
      <mesh position={[0, 6.0, -2.35]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.165, 0.165, 9.2, 18]} />
        <meshStandardMaterial color="#7b838c" roughness={0.36} metalness={0.55} />
      </mesh>
      {[-4.6, -2.3, 0, 2.3, 4.6].map((x) => (
        <mesh key={x} position={[x, 6.0, -2.35]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.2, 0.2, 0.11, 18]} />
          <meshStandardMaterial color="#4a5158" roughness={0.42} metalness={0.5} />
        </mesh>
      ))}
      <mesh position={[3.0, 5.99, -4.6]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.12, 0.12, 4.45, 14]} />
        <meshStandardMaterial color="#7b838c" roughness={0.36} metalness={0.55} />
      </mesh>
      <mesh position={[3.0, 5.97, -2.35]}>
        <sphereGeometry args={[0.2, 14, 10]} />
        <meshStandardMaterial color="#6d757e" roughness={0.36} metalness={0.55} />
      </mesh>
      <mesh position={[3.0, 5.97, -6.78]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.15, 0.16, 0.1, 16]} />
        <meshStandardMaterial color="#4a5158" roughness={0.42} metalness={0.5} />
      </mesh>
      {[-3.2, 0.5, 3.9].map((x) => (
        <mesh key={`strap-${x}`} position={[x, 6.32, -2.35]}>
          <cylinderGeometry args={[0.018, 0.018, 0.5, 6]} />
          <meshStandardMaterial color="#2a2622" roughness={0.5} metalness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

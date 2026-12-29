import * as THREE from 'three';
import { CrestBanner } from './CrestBanner';
import { LitWindow } from './LitWindow';

const BATTLEMENT_WIDTH = 3.44;
const MERLON_WIDTH = 0.64;
const MERLON_OFFSET = (BATTLEMENT_WIDTH - MERLON_WIDTH) / 2;
const MERLON_POSITIONS = [
  [-1, -1], [0, -1], [1, -1],
  [-1, 0],           [1, 0],
  [-1, 1],  [0, 1],  [1, 1],
] as const;

function KeepBattlements() {
  return (
    <group position={[-1, 12.4, -0.4]}>
      <mesh position={[0, 0.08, 0]}>
        <boxGeometry args={[3.24, 0.16, 3.24]} />
        <meshStandardMaterial color="#777d8c" roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.28, 0]}>
        <boxGeometry args={[BATTLEMENT_WIDTH, 0.24, BATTLEMENT_WIDTH]} />
        <meshStandardMaterial color="#858b99" roughness={0.92} />
      </mesh>
      {MERLON_POSITIONS.map(([x, z]) => (
        <group key={`${x}:${z}`} position={[x * MERLON_OFFSET, 0.4, z * MERLON_OFFSET]}>
          <mesh position={[0, 0.34, 0]}>
            <boxGeometry args={[MERLON_WIDTH, 0.68, MERLON_WIDTH]} />
            <meshStandardMaterial color="#858b99" roughness={0.92} />
          </mesh>
          <mesh position={[0, 0.72, 0]}>
            <boxGeometry args={[0.68, 0.08, 0.68]} />
            <meshStandardMaterial color="#dfe9f7" roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function Castle() {
  return (
    <group position={[-2.8, 1.0, -18.2]} scale={0.86}>
      {/* snowy rocky plinth */}
      <mesh position={[0, 0.8, 0]}>
        <cylinderGeometry args={[8.4, 9.6, 1.6, 14]} />
        <meshStandardMaterial color="#4a5260" roughness={0.95} />
      </mesh>
      <mesh position={[0, 1.62, 0]}>
        <cylinderGeometry args={[8.35, 8.4, 0.16, 14]} />
        <meshStandardMaterial color="#cdd9ea" roughness={0.92} />
      </mesh>
      {/* curtain wall */}
      <mesh position={[0, 3.4, 0]}>
        <boxGeometry args={[11.5, 4.0, 1.3]} />
        <meshStandardMaterial color="#7c8290" roughness={0.92} />
      </mesh>
      {Array.from({ length: 9 }, (_, i) => (
        <group key={i} position={[-4.8 + i * 1.2, 5.75, 0.25]}>
          <mesh>
            <boxGeometry args={[0.72, 0.75, 1.1]} />
            <meshStandardMaterial color="#858b99" roughness={0.92} />
          </mesh>
          <mesh position={[0, 0.44, 0]}>
            <boxGeometry args={[0.8, 0.12, 1.2]} />
            <meshStandardMaterial color="#dfe9f7" roughness={0.9} />
          </mesh>
        </group>
      ))}
      {/* gatehouse */}
      <mesh position={[0, 2.4, 0.76]}>
        <boxGeometry args={[2.4, 4.8, 0.3]} />
        <meshStandardMaterial color="#8d909b" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.6, 0.95]}>
        <boxGeometry args={[1.15, 2.5, 0.12]} />
        <meshStandardMaterial color="#141821" roughness={0.8} />
      </mesh>
      {[-0.36, -0.12, 0.12, 0.36].map((x) => (
        <mesh key={x} position={[x, 1.6, 1.03]}>
          <boxGeometry args={[0.055, 2.35, 0.05]} />
          <meshStandardMaterial color="#3b404b" metalness={0.6} roughness={0.5} />
        </mesh>
      ))}
      {/* side towers */}
      {[-5.4, 5.4].map((x) => (
        <group key={x} position={[x, 0, 0.5]}>
          <mesh position={[0, 4.7, 0]}>
            <cylinderGeometry args={[1.5, 1.65, 8.2, 20]} />
            <meshStandardMaterial color="#777d8c" roughness={0.92} />
          </mesh>
          <mesh position={[0, 8.8, 0]}>
            <cylinderGeometry args={[1.75, 1.75, 0.35, 20]} />
            <meshStandardMaterial color="#8e93a0" roughness={0.88} />
          </mesh>
          <mesh position={[0, 10.2, 0]}>
            <coneGeometry args={[1.95, 2.6, 20]} />
            <meshStandardMaterial color="#3a4456" roughness={0.72} />
          </mesh>
          <mesh position={[0, 10.35, 0]}>
            <coneGeometry args={[1.42, 1.85, 20]} />
            <meshStandardMaterial color="#dfe9f7" roughness={0.88} />
          </mesh>
          <LitWindow position={[0, 5.4, 1.5]} w={0.4} h={0.95} />
          <LitWindow position={[0, 7.4, 1.5]} w={0.4} h={0.9} />
          <mesh position={[0.85, 5.4, 1.35]}>
            <boxGeometry args={[0.32, 0.7, 0.09]} />
            <meshBasicMaterial color="#ffd27a" toneMapped={false} />
          </mesh>
          {/* flag on tower */}
          <mesh position={[0, 12.1, 0]}>
            <cylinderGeometry args={[0.035, 0.04, 1.3, 8]} />
            <meshStandardMaterial color="#3a2a1a" roughness={0.7} />
          </mesh>
          <mesh position={[0.37, 12.5, 0]}>
            <boxGeometry args={[0.74, 0.44, 0.04]} />
            <meshStandardMaterial color="#8e1c2a" roughness={0.82} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
      {/* central keep */}
      <mesh position={[-1.0, 7.7, -0.4]}>
        <boxGeometry args={[3.1, 9.4, 3.1]} />
        <meshStandardMaterial color="#747987" roughness={0.92} />
      </mesh>
      <KeepBattlements />
      <LitWindow position={[-1.0, 8.1, 1.18]} w={0.55} h={1.15} />
      <LitWindow position={[-1.0, 5.2, 1.18]} w={0.55} h={1.05} />
      <CrestBanner position={[-1.0, 12.12, 1.19]} scale={0.55} cloth="#8e1c2a" wallMount />
      <pointLight position={[0, 6.5, 3.0]} color="#ffcf8a" intensity={10} distance={12} decay={2} />
    </group>
  );
}

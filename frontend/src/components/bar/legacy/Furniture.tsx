import { useMemo } from 'react';
import * as THREE from 'three';
import { Barrel } from '../furniture/Barrel';
import { canvasTexture } from '../textures/canvasTexture';
import { glowTexture } from '../textures/lightTextures';
import { drawArchedWindow, drawStreet } from './textures';

export function LongTable({
  x,
  z,
  len,
  width = 1.02,
  rotY = 0,
  height = 0.8,
}: {
  x: number;
  z: number;
  len: number;
  width?: number;
  rotY?: number;
  height?: number;
}) {
  const wood = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#5a3820', roughness: 0.38, metalness: 0.06 }),
    [],
  );
  const dark = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#2c1a0f', roughness: 0.7 }),
    [],
  );
  return (
    <group position={[x, 0, z]} rotation-y={rotY}>
      <mesh position={[0, height, 0]} material={wood}>
        <boxGeometry args={[len, 0.085, width]} />
      </mesh>
      <mesh position={[0, height - 0.09, 0]} material={dark}>
        <boxGeometry args={[len - 0.22, 0.11, width - 0.2]} />
      </mesh>
      {[-1, 1].map((s) => {
        const lx = s * (len / 2 - 0.32);
        return (
          <group key={s} position={[lx, 0, 0]}>
            {[-1, 1].map((zs) => (
              <mesh key={zs} position={[0, height / 2 - 0.02, zs * (width / 2 - 0.14)]} material={dark}>
                <boxGeometry args={[0.11, height - 0.04, 0.11]} />
              </mesh>
            ))}
            <mesh position={[0, height * 0.42, 0]} material={dark}>
              <boxGeometry args={[0.09, 0.1, width - 0.28]} />
            </mesh>
            <mesh position={[0, 0.03, 0]} material={dark}>
              <boxGeometry args={[0.16, 0.06, width - 0.1]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function Bottle({ x, y, z, color }: { x: number; y: number; z: number; color: string }) {
  return (
    <group position={[x, y, z]}>
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.06, 0.07, 0.3, 8]} />
        <meshStandardMaterial color={color} roughness={0.18} metalness={0.05} transparent opacity={0.9} />
      </mesh>
      <mesh position={[0, 0.36, 0]}>
        <cylinderGeometry args={[0.022, 0.028, 0.14, 8]} />
        <meshStandardMaterial color={color} roughness={0.18} metalness={0.05} transparent opacity={0.9} />
      </mesh>
      <mesh position={[0, 0.44, 0]}>
        <cylinderGeometry args={[0.026, 0.026, 0.035, 8]} />
        <meshStandardMaterial color="#c9a24a" metalness={0.7} roughness={0.35} />
      </mesh>
    </group>
  );
}

export function Lamp({ x, y, z, shade = '#1f3a2e' }: { x: number; y: number; z: number; shade?: string }) {
  return (
    <group position={[x, y, z]}>
      <mesh position={[0, 0.82, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 1.5, 6]} />
        <meshStandardMaterial color="#12100d" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.16, 0]}>
        <cylinderGeometry args={[0.1, 0.13, 0.12, 12]} />
        <meshStandardMaterial color="#2a2a26" metalness={0.55} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.05, 0]}>
        <coneGeometry args={[0.3, 0.22, 16, 1, true]} />
        <meshStandardMaterial color={shade} roughness={0.5} metalness={0.3} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.05, 0]}>
        <sphereGeometry args={[0.075, 12, 10]} />
        <meshBasicMaterial color="#ffd58a" toneMapped={false} />
      </mesh>
      <sprite position={[0, 0.02, 0]} scale={[0.85, 0.85, 1]}>
        <spriteMaterial
          map={glowTexture()}
          color="#ffc77a"
          transparent
          opacity={0.5}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
    </group>
  );
}

function Shirt({ z, color }: { z: number; color: string }) {
  return (
    <group position={[-8.56, 5.35, z]}>
      <mesh>
        <boxGeometry args={[0.05, 0.62, 0.5]} />
        <meshStandardMaterial color={color} roughness={0.9} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, 0.16, s * 0.33]} rotation-x={s * 0.42}>
          <boxGeometry args={[0.05, 0.2, 0.2]} />
          <meshStandardMaterial color={color} roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

function WindowView({ z }: { z: number }) {
  const tex = useMemo(() => canvasTexture('street', 300, 420, drawStreet), []);
  return (
    <group position={[0, 0, z]}>
      {/* glass with the street outside — slightly emissive, like daylight */}
      <mesh position={[8.57, 3.0, 0]} rotation-y={-Math.PI / 2}>
        <planeGeometry args={[2.28, 2.7]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      <mesh position={[8.57, 4.35, 0]} rotation-y={-Math.PI / 2}>
        <circleGeometry args={[1.14, 24, 0, Math.PI]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      {/* frame */}
      {[-1.17, 1.17].map((dz) => (
        <mesh key={dz} position={[8.5, 3.0, dz]}>
          <boxGeometry args={[0.1, 2.7, 0.1]} />
          <meshStandardMaterial color="#1c140d" roughness={0.8} />
        </mesh>
      ))}
      <mesh position={[8.5, 4.36, 0]} rotation-y={-Math.PI / 2}>
        <torusGeometry args={[1.16, 0.06, 8, 22, Math.PI]} />
        <meshStandardMaterial color="#1c140d" roughness={0.8} />
      </mesh>
      {[1.63, 4.34].map((y) => (
        <mesh key={y} position={[8.5, y, 0]}>
          <boxGeometry args={[0.1, 0.09, 2.42]} />
          <meshStandardMaterial color="#1c140d" roughness={0.8} />
        </mesh>
      ))}
      <mesh position={[8.46, 2.98, 0]}>
        <boxGeometry args={[0.06, 2.6, 0.06]} />
        <meshStandardMaterial color="#1c140d" roughness={0.8} />
      </mesh>
      <mesh position={[8.46, 3.0, 0]}>
        <boxGeometry args={[0.06, 0.07, 2.3]} />
        <meshStandardMaterial color="#1c140d" roughness={0.8} />
      </mesh>
      {/* window sill */}
      <mesh position={[8.44, 1.58, 0]}>
        <boxGeometry args={[0.3, 0.08, 2.6]} />
        <meshStandardMaterial color="#2a1a10" roughness={0.75} />
      </mesh>
      {/* deep green curtains */}
      {[-1.05, 1.05].map((dz, i) => (
        <mesh key={dz} position={[8.36, 3.15, dz]} rotation-y={i === 0 ? 0.12 : -0.12}>
          <boxGeometry args={[0.08, 3.35, 0.5]} />
          <meshStandardMaterial color="#0f2b22" roughness={0.92} />
        </mesh>
      ))}
      <mesh position={[8.42, 4.86, 0]}>
        <boxGeometry args={[0.08, 0.08, 2.8]} />
        <meshStandardMaterial color="#1c140d" roughness={0.8} />
      </mesh>
      {/* blue banquette under the window */}
      <mesh position={[7.98, 0.42, 0]}>
        <boxGeometry args={[0.72, 0.42, 2.35]} />
        <meshStandardMaterial color="#1e4c63" roughness={0.85} />
      </mesh>
      <mesh position={[8.34, 0.82, 0]}>
        <boxGeometry args={[0.22, 0.62, 2.35]} />
        <meshStandardMaterial color="#173d52" roughness={0.85} />
      </mesh>
      {[-0.72, 0, 0.72].map((dz) => (
        <mesh key={dz} position={[7.98, 0.66, dz]}>
          <boxGeometry args={[0.56, 0.1, 0.62]} />
          <meshStandardMaterial color="#27607c" roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

function ArchedWindow({
  x,
  z,
  width = 1.8,
  height = 3.6,
  bottom = 1.45,
  flip = false,
}: {
  x: number;
  z: number;
  width?: number;
  height?: number;
  bottom?: number;
  flip?: boolean;
}) {
  const tex = useMemo(() => canvasTexture('arch-window', 512, 1024, drawArchedWindow), []);
  return (
    <mesh position={[x, bottom + height / 2, z]} scale={[flip ? -1 : 1, 1, 1]}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={tex} transparent alphaTest={0.02} toneMapped={false} />
    </mesh>
  );
}

export function RoundTable({ x, z, radius = 0.64, scale = 1 }: { x: number; z: number; radius?: number; scale?: number }) {
  return (
    <group position={[x, 0, z]} scale={scale}>
      <Barrel x={0} z={0} scale={0.97} />
      <mesh position={[0, 0.99, 0]}>
        <cylinderGeometry args={[radius * 0.96, radius * 0.96, 0.05, 26]} />
        <meshStandardMaterial color="#2f1b10" roughness={0.55} />
      </mesh>
      <mesh position={[0, 1.04, 0]}>
        <cylinderGeometry args={[radius, radius, 0.07, 26]} />
        <meshStandardMaterial color="#5c3820" roughness={0.36} metalness={0.08} />
      </mesh>
    </group>
  );
}

export function GarlicSculpture({ x, y, z, scale = 1 }: { x: number; y: number; z: number; scale?: number }) {
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#efe7d5',
        roughness: 0.55,
        emissive: '#63563f',
        emissiveIntensity: 0.16,
      }),
    [],
  );
  return (
    <group position={[x, y, z]} scale={scale}>
      <mesh position={[0, 0.17, 0]} scale={[1, 1.02, 1]} material={mat}>
        <sphereGeometry args={[0.145, 14, 12]} />
      </mesh>
      {[
        [-0.09, 0.1, 0.03],
        [0.09, 0.1, -0.02],
        [0, 0.09, 0.09],
        [0, 0.1, -0.08],
      ].map(([dx, dy, dz], i) => (
        <mesh key={i} position={[dx, dy, dz]} material={mat}>
          <sphereGeometry args={[0.085, 10, 9]} />
        </mesh>
      ))}
      <mesh position={[0.015, 0.38, 0]} rotation-z={-0.16} material={mat}>
        <coneGeometry args={[0.06, 0.24, 10]} />
      </mesh>
      <mesh position={[0.055, 0.48, 0]} rotation-z={-0.5} material={mat}>
        <coneGeometry args={[0.028, 0.13, 8]} />
      </mesh>
    </group>
  );
}

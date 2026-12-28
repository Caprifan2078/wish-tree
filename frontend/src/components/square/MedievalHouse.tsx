import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { glowTexture } from '../scene/glowTexture';
import { getEntranceSignTexture } from './textures';

export function gableGeometry(width: number, roofHeight: number, depth: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(width / 2, 0);
  shape.lineTo(0, roofHeight);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

function ChimneySmoke({ position }: { position: [number, number, number] }) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    group.current.children.forEach((child, i) => {
      const t = (clock.elapsedTime * 0.11 + i * 0.25) % 1;
      child.position.y = t * 1.5;
      child.position.x = Math.sin(t * 4 + i) * 0.14;
      const sc = 0.32 + t * 0.75;
      child.scale.set(sc, sc, 1);
      const mat = (child as THREE.Sprite).material as THREE.SpriteMaterial;
      mat.opacity = Math.sin(Math.PI * t) * 0.26;
    });
  });
  return (
    <group ref={group} position={position}>
      {[0, 1, 2, 3].map((i) => (
        <sprite key={i} position={[0, 0, 0]} scale={[0.4, 0.4, 1]}>
          <spriteMaterial
            map={glowTexture()}
            color="#cdd6e4"
            transparent
            opacity={0}
            depthWrite={false}
          />
        </sprite>
      ))}
    </group>
  );
}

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

export function MedievalHouse({
  position,
  rotationY = 0,
  width,
  height,
  depth = 3.2,
  plaster = '#d6bf9a',
  roof = '#552822',
  floors = 2,
  doorAction,
  doorX,
  canopy = false,
}: {
  position: [number, number, number];
  rotationY?: number;
  width: number;
  height: number;
  depth?: number;
  plaster?: string;
  roof?: string;
  floors?: number;
  doorAction?: () => void;
  doorX?: number;
  canopy?: boolean;
}) {
  const roofH = Math.min(width * 0.58, 2.8);
  const gable = useMemo(() => gableGeometry(width, roofH, 0.26), [width, roofH]);
  const roofLen = Math.sqrt((width / 2 + 0.35) ** 2 + (roofH + 0.12) ** 2);
  const angle = Math.atan2(roofH, width / 2 + 0.25);
  const floorH = (height - 0.5) / floors;
  const windowRows = Array.from({ length: floors }, (_, i) => 0.65 + i * floorH + floorH * 0.45);
  return (
    <group position={position} rotation-y={rotationY}>
      {/* plaster body */}
      <mesh position={[0, height / 2, 0]}>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial color={plaster} roughness={0.9} />
      </mesh>
      {/* gable walls front & back */}
      <mesh position={[0, height, depth / 2 - 0.13]} geometry={gable}>
        <meshStandardMaterial color={plaster} roughness={0.9} />
      </mesh>
      <mesh position={[0, height, -depth / 2 + 0.13]} geometry={gable}>
        <meshStandardMaterial color={plaster} roughness={0.9} />
      </mesh>
      {/* timber frame on facade */}
      {[-width / 2 + 0.1, -width * 0.17, width * 0.17, width / 2 - 0.1].map((x) => (
        <mesh key={x} position={[x, height / 2, depth / 2 + 0.035]}>
          <boxGeometry args={[0.16, height, 0.08]} />
          <meshStandardMaterial color="#3a2111" roughness={0.8} />
        </mesh>
      ))}
      {[0.12, height * 0.33, height * 0.66, height - 0.08].map((y) => (
        <mesh key={y} position={[0, y, depth / 2 + 0.035]}>
          <boxGeometry args={[width, 0.15, 0.08]} />
          <meshStandardMaterial color="#3a2111" roughness={0.8} />
        </mesh>
      ))}
      {floors > 1 &&
        [0, 1].map((side) => (
          <mesh
            key={side}
            position={[side === 0 ? -width * 0.34 : width * 0.34, height * 0.5, depth / 2 + 0.035]}
            rotation-z={side === 0 ? 0.55 : -0.55}
          >
            <boxGeometry args={[0.13, floorH * 0.9, 0.08]} />
            <meshStandardMaterial color="#3a2111" roughness={0.8} />
          </mesh>
        ))}
      {/* gable timber */}
      <mesh position={[0, height + roofH * 0.45, depth / 2 + 0.03]}>
        <boxGeometry args={[0.14, roofH * 0.78, 0.08]} />
        <meshStandardMaterial color="#3a2111" roughness={0.8} />
      </mesh>
      {/* windows */}
      {windowRows.map((y, fi) =>
        [-width * 0.24, width * 0.24].map((x, wi) =>
          fi === 0 && wi === ((doorX ?? width * 0.24) < 0 ? 0 : 1) ? null : (
            <LitWindow key={`${fi}-${wi}`} position={[x, y, depth / 2 + 0.05]} w={0.55} h={floorH * 0.48} />
          ),
        ),
      )}
      {height > 5.4 && <LitWindow position={[0, height + roofH * 0.36, depth / 2 + 0.06]} w={0.44} h={0.55} />}
      {/* door */}
      <group position={[doorX ?? width * 0.24, 0.7, depth / 2 + 0.06]}>
        {doorAction && (
          <sprite position={[0, 0.25, 0.14]} scale={[2.1, 2.5, 1]} raycast={() => null}>
            <spriteMaterial
              map={glowTexture()}
              color="#ffbf66"
              transparent
              opacity={0.32}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </sprite>
        )}
        <mesh>
          <boxGeometry args={[0.62, 1.32, 0.1]} />
          <meshStandardMaterial
            color={doorAction ? '#6a2f1c' : '#4a2a14'}
            roughness={0.7}
            emissive={doorAction ? '#3a1205' : '#000000'}
            emissiveIntensity={doorAction ? 0.45 : 0}
          />
        </mesh>
        {doorAction ? (
          <>
            {/* magical golden door frame, Christmas wreath and glowing knob */}
            {[-0.35, 0.35].map((x) => (
              <mesh key={x} position={[x, 0, 0.085]}>
                <boxGeometry args={[0.05, 1.4, 0.06]} />
                <meshStandardMaterial color="#e2b04a" metalness={0.8} roughness={0.28} emissive="#6b3f07" emissiveIntensity={0.35} />
              </mesh>
            ))}
            <mesh position={[0, 0.68, 0.085]}>
              <torusGeometry args={[0.33, 0.035, 8, 26, Math.PI]} />
              <meshStandardMaterial color="#e2b04a" metalness={0.8} roughness={0.28} emissive="#6b3f07" emissiveIntensity={0.35} />
            </mesh>
            <mesh position={[0, 0.28, 0.12]}>
              <torusGeometry args={[0.17, 0.05, 10, 26]} />
              <meshStandardMaterial color="#1d6b45" roughness={0.75} />
            </mesh>
            {[-0.05, 0.05].map((x, i) => (
              <mesh key={x} position={[x, 0.08, 0.16]} rotation-z={i === 0 ? 0.55 : -0.55} scale={[1, 0.55, 0.4]}>
                <sphereGeometry args={[0.055, 12, 10]} />
                <meshStandardMaterial color="#cf2939" roughness={0.5} />
              </mesh>
            ))}
            {[-0.13, 0, 0.13].map((x) => (
              <mesh key={x} position={[x, 0.28 + (x === 0 ? 0.16 : 0.02), 0.155]}>
                <sphereGeometry args={[0.032, 10, 8]} />
                <meshBasicMaterial color="#ffd27a" toneMapped={false} />
              </mesh>
            ))}
            <mesh position={[0.2, 0.0, 0.12]}>
              <sphereGeometry args={[0.05, 12, 10]} />
              <meshBasicMaterial color="#ffd27a" toneMapped={false} />
            </mesh>
            <pointLight position={[0, 0.75, 0.65]} color="#ffc978" intensity={5} distance={4.5} decay={2} />
          </>
        ) : (
          <>
            <mesh position={[0, 0.68, 0.02]}>
              <cylinderGeometry args={[0.31, 0.31, 0.1, 20, 1, false, 0, Math.PI]} />
              <meshStandardMaterial color="#4a2a14" roughness={0.7} />
            </mesh>
            <mesh position={[0.18, 0, 0.08]}>
              <sphereGeometry args={[0.035, 8, 8]} />
              <meshStandardMaterial color="#e2b04a" metalness={0.85} roughness={0.25} />
            </mesh>
          </>
        )}
        <mesh position={[0, -0.7, 0.27]}>
          <boxGeometry args={[0.95, 0.1, 0.55]} />
          <meshStandardMaterial color="#6b3f23" roughness={0.75} />
        </mesh>
        {doorAction && (
          <mesh
            position={[0, 0.18, 0.24]}
            onClick={(e) => {
              e.stopPropagation();
              doorAction();
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              const c = document.querySelector('canvas');
              if (c) c.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              const c = document.querySelector('canvas');
              if (c) c.style.cursor = '';
            }}
          >
            <boxGeometry args={[0.7, 1.7, 0.06]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        )}
        {canopy && (
          <group>
            {/* timber brackets */}
            {[-0.44, 0.44].map((x) => (
              <mesh key={x} position={[x, 0.78, 0.16]}>
                <boxGeometry args={[0.07, 0.07, 0.44]} />
                <meshStandardMaterial color="#3a2111" roughness={0.8} />
              </mesh>
            ))}
            {/* snow-topped porch roof */}
            <mesh position={[0, 0.86, 0.3]} rotation-x={0.34}>
              <boxGeometry args={[1.16, 0.07, 0.66]} />
              <meshStandardMaterial color="#5a2a22" roughness={0.82} />
            </mesh>
            <mesh position={[0, 0.905, 0.3]} rotation-x={0.34}>
              <boxGeometry args={[1.18, 0.045, 0.68]} />
              <meshStandardMaterial color="#e4eefb" roughness={0.88} />
            </mesh>
            <mesh position={[0, 0.8, 0.63]} rotation-x={0.34}>
              <boxGeometry args={[1.16, 0.09, 0.03]} />
              <meshStandardMaterial color="#3a2111" roughness={0.8} />
            </mesh>
            {/* hanging «ВХОД» board */}
            <mesh position={[0, 0.6, 0.3]}>
              <planeGeometry args={[0.74, 0.22]} />
              <meshBasicMaterial map={getEntranceSignTexture()} transparent toneMapped={false} />
            </mesh>
            {/* warm porch lanterns */}
            {[-0.55, 0.55].map((x) => (
              <group key={`lantern-${x}`} position={[x, 0.6, 0.34]}>
                <mesh>
                  <sphereGeometry args={[0.055, 10, 8]} />
                  <meshBasicMaterial color="#ffd27a" toneMapped={false} />
                </mesh>
                <mesh position={[0, 0.07, 0]}>
                  <cylinderGeometry args={[0.045, 0.06, 0.03, 8]} />
                  <meshStandardMaterial color="#1d1b18" metalness={0.7} roughness={0.45} />
                </mesh>
              </group>
            ))}
          </group>
        )}
      </group>
      {/* roof panels */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh
            position={[side * (width / 4 + 0.04), height + roofH / 2, 0]}
            rotation-z={side === -1 ? angle : -angle}
          >
            <boxGeometry args={[roofLen, 0.18, depth + 0.8]} />
            <meshStandardMaterial color={roof} roughness={0.8} />
          </mesh>
          <mesh
            position={[side * (width / 4 + 0.04), height + roofH / 2 + 0.13, 0]}
            rotation-z={side === -1 ? angle : -angle}
          >
            <boxGeometry args={[roofLen * 0.97, 0.13, depth + 0.86]} />
            <meshStandardMaterial color="#e4eefb" roughness={0.88} />
          </mesh>
        </group>
      ))}
      {/* chimney */}
      <mesh position={[width * 0.24, height + roofH * 0.62, -depth * 0.1]}>
        <boxGeometry args={[0.46, 1.35, 0.46]} />
        <meshStandardMaterial color="#7c4534" roughness={0.9} />
      </mesh>
      <mesh position={[width * 0.24, height + roofH * 0.62 + 0.72, -depth * 0.1]}>
        <boxGeometry args={[0.56, 0.1, 0.56]} />
        <meshStandardMaterial color="#e4eefb" roughness={0.88} />
      </mesh>
      <ChimneySmoke position={[width * 0.24, height + roofH * 0.62 + 0.85, -depth * 0.1]} />
      {/* icicles */}
      {[-width * 0.38, -width * 0.12, width * 0.14, width * 0.4].map((x, i) => (
        <mesh key={i} position={[x, height - 0.14, depth / 2 + 0.42]} rotation-x={Math.PI}>
          <coneGeometry args={[0.045, 0.24 + (i % 2) * 0.12, 8]} />
          <meshBasicMaterial color="#d6e7fb" transparent opacity={0.8} />
        </mesh>
      ))}
    </group>
  );
}

import { type ThreeEvent, useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { glowTexture } from '../scene/glowTexture';
import { playCrestSound } from './crestAudio';
import { FireFlames } from './FireFlames';
import { MantelClock } from './MantelClock';
import { getBrickTexture } from './textures';
import { Nutcracker } from './Toys';

const MANTEL_Y = 3.08;
const MANTEL_THICKNESS = 0.26;
const MANTEL_TOP = MANTEL_Y + MANTEL_THICKNESS / 2;
const HEARTH_HEIGHT = 0.18;
const CHIMNEY_WIDTH = 2.45;
const CHIMNEY_HEIGHT = 6.1;
const PILLAR_WIDTH = 0.56;
const PILLAR_HEIGHT = 3;
const PILLAR_DEPTH = 0.72;

const STOCKING_OUTLINE = new THREE.Shape();
STOCKING_OUTLINE.moveTo(-0.12, -0.08);
STOCKING_OUTLINE.lineTo(0.12, -0.08);
STOCKING_OUTLINE.lineTo(0.12, -0.43);
STOCKING_OUTLINE.quadraticCurveTo(0.12, -0.46, 0.15, -0.46);
STOCKING_OUTLINE.lineTo(0.26, -0.46);
STOCKING_OUTLINE.bezierCurveTo(0.33, -0.46, 0.375, -0.495, 0.375, -0.56);
STOCKING_OUTLINE.bezierCurveTo(0.375, -0.62, 0.33, -0.66, 0.26, -0.66);
STOCKING_OUTLINE.lineTo(-0.093, -0.66);
STOCKING_OUTLINE.quadraticCurveTo(-0.13, -0.66, -0.13, -0.623);
STOCKING_OUTLINE.closePath();

const STOCKING_THICKNESS = 0.07;
const STOCKING_EXTRUSION = { depth: STOCKING_THICKNESS, bevelEnabled: false, curveSegments: 8 };

function garlandDepth(x: number) {
  return 0.9 - 0.1 * Math.cos((x / 2.6) * Math.PI);
}

function makePillarGeometry() {
  const geometry = new THREE.BoxGeometry(PILLAR_WIDTH, PILLAR_HEIGHT, PILLAR_DEPTH);
  const { normal, uv } = geometry.attributes;

  // Match the chimney's brick scale and wrap the front courses around the corners.
  for (let i = 0; i < uv.count; i++) {
    const faceU = uv.getX(i);
    const side = normal.getX(i);
    let u = faceU * PILLAR_WIDTH;
    if (side === 1) u = PILLAR_WIDTH + faceU * PILLAR_DEPTH;
    if (side === -1) u = (faceU - 1) * PILLAR_DEPTH;
    const faceHeight = normal.getY(i) === 0 ? PILLAR_HEIGHT : PILLAR_DEPTH;
    uv.setXY(i, u / CHIMNEY_WIDTH, (uv.getY(i) * faceHeight) / CHIMNEY_HEIGHT);
  }

  return geometry;
}

function Stocking({ x, color }: { x: number; color: string }) {
  return (
    <group position={[x, 2.86, 0.93]}>
      <mesh position={[-0.07, 0.06, -0.035]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.014, 0.014, 0.09, 8]} />
        <meshStandardMaterial color="#b78a37" metalness={0.75} roughness={0.35} />
      </mesh>
      <mesh position={[-0.07, 0.01, 0]}>
        <boxGeometry args={[0.035, 0.036, 0.022]} />
        <meshStandardMaterial color="#f5efe2" roughness={0.85} />
      </mesh>
      <mesh position={[0, -0.06, 0]}>
        <boxGeometry args={[0.3, 0.13, 0.09]} />
        <meshStandardMaterial color="#f5efe2" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0, -STOCKING_THICKNESS / 2]}>
        <extrudeGeometry args={[STOCKING_OUTLINE, STOCKING_EXTRUSION]} />
        <meshStandardMaterial color={color} roughness={0.75} />
      </mesh>
      <mesh position={[-0.07, 0.06, 0]}>
        <torusGeometry args={[0.035, 0.011, 8, 16]} />
        <meshStandardMaterial color="#f6c453" metalness={0.9} roughness={0.25} />
      </mesh>
    </group>
  );
}

export function Fireplace({ crest }: { crest: THREE.Texture }) {
  const brick = useMemo(getBrickTexture, []);
  const pillarGeometry = useMemo(makePillarGeometry, []);
  const fireLight = useRef<THREE.PointLight>(null);
  const glowRef = useRef<THREE.SpriteMaterial>(null);
  const sparksRef = useRef<THREE.Group>(null);

  // The framed royal crest is clickable: tapping it plays a short sound.
  const handleCrestClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (e.delta > 9) return;
    void playCrestSound();
  };
  const setCrestCursor = (on: boolean) => {
    const c = document.querySelector('canvas');
    if (c) c.style.cursor = on ? 'pointer' : '';
  };

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (fireLight.current) {
      fireLight.current.intensity = 22 + Math.sin(t * 9.3) * 4 + Math.sin(t * 17.7) * 2.5;
    }
    if (glowRef.current) glowRef.current.opacity = 0.12 + Math.sin(t * 8.1) * 0.03;
    if (sparksRef.current) {
      sparksRef.current.children.forEach((child, i) => {
        const cyc = (t * (0.32 + (i % 4) * 0.06) + i * 0.37) % 1;
        child.position.y = 0.6 + cyc * 1.3;
        child.position.x = [-0.28, -0.1, 0.08, 0.25, 0.0, -0.2, 0.16, 0.3, -0.16, 0.12][i % 10] + Math.sin(t * 4 + i) * 0.07;
        child.position.z = 0.62 + Math.cos(t * 3.1 + i * 1.7) * 0.05;
        const sc = Math.sin(Math.PI * Math.min(1, cyc * 1.05));
        child.scale.setScalar(Math.max(0.001, sc * 1.6));
      });
    }
  });

  return (
    <group position={[4.75, 0, -6.95]}>
      {/* chimney breast + pillars */}
      <mesh position={[0, 6.15, 0.22]}>
        <boxGeometry args={[CHIMNEY_WIDTH, CHIMNEY_HEIGHT, 0.48]} />
        <meshStandardMaterial map={brick} roughness={0.92} metalness={0.02} />
      </mesh>
      {[-0.98, 0.98].map((x) => (
        <mesh key={x} position={[x, PILLAR_HEIGHT / 2, 0.36]} geometry={pillarGeometry}>
          <meshStandardMaterial map={brick} roughness={0.92} metalness={0.02} />
        </mesh>
      ))}
      <mesh position={[0, 1.45, 0.14]}>
        <boxGeometry args={[1.5, 2.5, 0.3]} />
        <meshBasicMaterial color="#0b0705" />
      </mesh>
      {/* mantel */}
      <mesh position={[0, MANTEL_Y, 0.48]}>
        <boxGeometry args={[3.15, MANTEL_THICKNESS, 1.02]} />
        <meshStandardMaterial color="#4b2c18" roughness={0.55} metalness={0.05} />
      </mesh>
      <mesh position={[0, 2.88, 0.44]}>
        <boxGeometry args={[2.75, 0.14, 0.88]} />
        <meshStandardMaterial color="#321b0e" roughness={0.6} />
      </mesh>
      {/* hearth */}
      <mesh position={[0, HEARTH_HEIGHT / 2, 0.85]}>
        <boxGeometry args={[3.5, HEARTH_HEIGHT, 1.85]} />
        <meshStandardMaterial color="#5a554e" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.2, 0.85]}>
        <boxGeometry args={[2.5, 0.06, 1.2]} />
        <meshStandardMaterial color="#2b2622" roughness={0.9} />
      </mesh>
      {/* logs */}
      {[
        [-0.08, 0.36, 0.55, 0.08],
        [0.05, 0.48, 0.58, 0.07],
        [0.02, 0.31, 0.64, 0.06],
      ].map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} rotation-z={Math.PI / 2} rotation-y={i * 0.25}>
          <cylinderGeometry args={[r, r, 1.0, 10]} />
          <meshStandardMaterial color={i === 1 ? '#4a2c16' : '#38200f'} roughness={0.95} />
        </mesh>
      ))}
      {/* embers */}
      {[-0.3, -0.1, 0.14, 0.32].map((x, i) => (
        <mesh key={i} position={[x, 0.26, 0.62]}>
          <sphereGeometry args={[0.045, 8, 8]} />
          <meshBasicMaterial color={i % 2 === 0 ? '#ff9a3c' : '#ffcf6a'} toneMapped={false} />
        </mesh>
      ))}
      {/* iron fire grate */}
      {[-0.36, -0.12, 0.12, 0.36].map((x) => (
        <mesh key={x} position={[x, 0.52, 0.76]}>
          <cylinderGeometry args={[0.017, 0.017, 0.62, 8]} />
          <meshStandardMaterial color="#1b1714" metalness={0.75} roughness={0.45} />
        </mesh>
      ))}
      <mesh position={[0, 0.34, 0.76]}>
        <boxGeometry args={[0.92, 0.045, 0.045]} />
        <meshStandardMaterial color="#1b1714" metalness={0.75} roughness={0.45} />
      </mesh>
      <MantelClock position={[0, MANTEL_TOP, 0.61]} />
      {/* sparks */}
      <group ref={sparksRef}>
        {Array.from({ length: 16 }, (_, i) => (
          <mesh key={i} position={[0, 0.7, 0.62]}>
            <sphereGeometry args={[0.03, 8, 8]} />
            <meshBasicMaterial color={i % 2 === 0 ? '#ffb347' : '#ffe08a'} toneMapped={false} />
          </mesh>
        ))}
      </group>
      {/* spare firewood */}
      <group position={[-1.95, 0, 0.35]}>
        {[
          [0, 0.12, 0],
          [0.19, 0.12, 0.02],
          [-0.17, 0.12, -0.02],
          [0.09, 0.31, 0],
          [-0.08, 0.31, 0.02],
          [0.01, 0.5, 0],
        ].map(([x, y, z], i) => (
          <mesh key={i} position={[x, y, z]} rotation-z={Math.PI / 2} rotation-y={0.15 * (i % 3)}>
            <cylinderGeometry args={[0.085, 0.085, 0.52, 12]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#5a3a22' : '#6b482b'} roughness={0.9} />
          </mesh>
        ))}
      </group>
      {/* glow + flames */}
      <sprite position={[0, 0.95, 0.75]} scale={[1.4, 1.4, 1]}>
        <spriteMaterial
          ref={glowRef}
          map={glowTexture()}
          color="#ff7a2a"
          transparent
          opacity={0.12}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
      <FireFlames />
      <pointLight
        ref={fireLight}
        position={[0, 1.15, 1.15]}
        color="#ff8f3c"
        intensity={22}
        distance={14}
        decay={2}
      />
      {/* mantel garland */}
      {Array.from({ length: 15 }, (_, i) => {
        const t = i / 14;
        const x = -1.3 + t * 2.6;
        const radius = 0.125 - Math.abs(t - 0.5) * 0.045;
        return (
          <mesh key={i} position={[x, MANTEL_TOP + radius * 0.65, garlandDepth(x)]}>
            <sphereGeometry args={[radius, 8, 7]} />
            <meshStandardMaterial color={i % 3 === 0 ? '#1c5a3c' : '#12452d'} roughness={0.85} />
          </mesh>
        );
      })}
      {[-1.25, -0.75, -0.25, 0.25, 0.75, 1.25].map((x, i) => (
        <group key={i} position={[x, MANTEL_TOP + 0.075, garlandDepth(x) + 0.09]}>
          <mesh>
            <sphereGeometry args={[0.055, 10, 10]} />
            <meshStandardMaterial
              color={['#d93c45', '#f6c453', '#3cb8e6', '#d93c45', '#f6c453', '#3cb8e6'][i]}
              roughness={0.22}
              metalness={0.45}
              emissive={['#d93c45', '#f6c453', '#3cb8e6'][i % 3]}
              emissiveIntensity={0.35}
            />
          </mesh>
        </group>
      ))}
      {/* stockings */}
      <Stocking x={-0.72} color="#b52e3a" />
      <Stocking x={0} color="#1f6a4b" />
      <Stocking x={0.72} color="#c73d49" />
      {/* candles on mantel */}
      {[-1.35, 1.35].map((x, i) => (
        <group key={i} position={[x, MANTEL_TOP, 0.55]}>
          <mesh position={[0, 0.09, 0]}>
            <cylinderGeometry args={[0.055, 0.07, 0.18, 12]} />
            <meshStandardMaterial color="#f2e3c2" roughness={0.7} />
          </mesh>
          <sprite position={[0, 0.25, 0]} scale={[0.5, 0.5, 1]}>
            <spriteMaterial
              map={glowTexture()}
              color="#ffc46b"
              transparent
              opacity={0.8}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </sprite>
          <mesh position={[0, 0.22, 0]}>
            <coneGeometry args={[0.022, 0.09, 6]} />
            <meshBasicMaterial color="#ffd37a" toneMapped={false} />
          </mesh>
        </group>
      ))}
      {/* framed royal crest above mantel (clickable: plays a sound) */}
      <group
        position={[0, 5.55, 0.5]}
        onClick={handleCrestClick}
        onPointerOver={(e) => {
          e.stopPropagation();
          setCrestCursor(true);
        }}
        onPointerOut={() => setCrestCursor(false)}
      >
        <mesh position={[0, 0, -0.02]}>
          <boxGeometry args={[1.95, 1.95, 0.12]} />
          <meshStandardMaterial color="#3a200f" roughness={0.5} metalness={0.2} />
        </mesh>
        {[
          [0, 0.93, 1.9, 0.13],
          [0, -0.93, 1.9, 0.13],
          [-0.9, 0, 0.13, 1.75],
          [0.9, 0, 0.13, 1.75],
        ].map(([x, y, w, h], i) => (
          <mesh key={i} position={[x, y, 0.05]}>
            <boxGeometry args={[w, h, 0.1]} />
            <meshStandardMaterial
              color="#e2b04a"
              metalness={0.85}
              roughness={0.28}
              emissive="#6b4510"
              emissiveIntensity={0.35}
            />
          </mesh>
        ))}
        <CrestPainting texture={crest} />
        {/* corner rosettes */}
        {[
          [-0.9, 0.93],
          [0.9, 0.93],
          [-0.9, -0.93],
          [0.9, -0.93],
        ].map(([x, y], i) => (
          <mesh key={i} position={[x, y, 0.09]}>
            <sphereGeometry args={[0.095, 12, 10]} />
            <meshStandardMaterial color="#f6c453" metalness={0.9} roughness={0.22} />
          </mesh>
        ))}
      </group>
      {/* nutcracker toy on the hearth */}
      <Nutcracker position={[-1.4, HEARTH_HEIGHT, 1.18]} rotationY={0.15} />
      {/* wall sconces around crest */}
      {[-1.45, 1.45].map((x, i) => (
        <group key={i} position={[x, 5.5, -0.05]}>
          <mesh position={[0, 0, 0.02]}>
            <boxGeometry args={[0.12, 0.34, 0.06]} />
            <meshStandardMaterial color="#d9a441" metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.1, 0.14]}>
            <boxGeometry args={[0.06, 0.045, 0.24]} />
            <meshStandardMaterial color="#9d6f2d" metalness={0.7} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.119, 0.24]}>
            <cylinderGeometry args={[0.09, 0.065, 0.026, 12]} />
            <meshStandardMaterial color="#d9a441" metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.222, 0.24]}>
            <cylinderGeometry args={[0.045, 0.06, 0.18, 10]} />
            <meshStandardMaterial color="#f3e6ca" roughness={0.7} />
          </mesh>
          <sprite position={[0, 0.38, 0.26]} scale={[0.8, 0.8, 1]}>
            <spriteMaterial
              map={glowTexture()}
              color="#ffca7a"
              transparent
              opacity={0.75}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </sprite>
          <pointLight position={[0, 0.4, 0.62]} color="#ffcf8a" intensity={9} distance={6} decay={2} />
        </group>
      ))}
    </group>
  );
}

function CrestPainting({ texture }: { texture: THREE.Texture }) {
  return (
    <mesh position={[0, 0, 0.06]}>
      <planeGeometry args={[1.68, 1.68]} />
      <meshStandardMaterial
        map={texture}
        roughness={0.5}
        metalness={0.15}
        emissive="#ffffff"
        emissiveMap={texture}
        emissiveIntensity={0.22}
      />
    </mesh>
  );
}

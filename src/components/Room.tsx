import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import {
  DetailedTree,
  FairyLights,
  TreeTrunk,
  glowTexture,
  makeStarGeometry,
  treeSurfaceRadius,
} from './TreeScene';

function makeCanvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  repeat?: [number, number],
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeat[0], repeat[1]);
  }
  return texture;
}

function makeWoodWallTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#3a2418';
    ctx.fillRect(0, 0, w, h);
    const rows = 8;
    for (let i = 0; i < rows; i++) {
      const y = (i / rows) * h;
      const rh = h / rows;
      ctx.fillStyle = i % 2 === 0 ? '#422a1b' : '#3a2417';
      ctx.fillRect(0, y, w, rh - 2);
      ctx.fillStyle = 'rgba(16,8,4,0.55)';
      ctx.fillRect(0, y + rh - 2, w, 3);
      for (let g = 0; g < 5; g++) {
        ctx.strokeStyle = `rgba(20,10,5,${0.08 + (g % 3) * 0.04})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        const gy = y + 6 + g * (rh / 6);
        ctx.moveTo(0, gy);
        ctx.bezierCurveTo(w * 0.3, gy + 3, w * 0.6, gy - 3, w, gy + 1);
        ctx.stroke();
      }
    }
  }, [3, 2]);
}

function makeBrickTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#2f231e';
    ctx.fillRect(0, 0, w, h);
    const rows = 8;
    const rh = h / rows;
    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * 0.5;
      const cols = 4;
      for (let c = -1; c <= cols; c++) {
        const bw = w / cols;
        const x = (c + offset) * bw;
        const shade = 92 + ((r * 7 + c * 13) % 4) * 9;
        ctx.fillStyle = `rgb(${shade + 16}, ${Math.floor(shade * 0.62)}, ${Math.floor(shade * 0.44)})`;
        ctx.fillRect(x + 2, r * rh + 2, bw - 4, rh - 4);
      }
    }
  }, [2, 3]);
}

function makeRugTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(512, 512, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, w / 2);
    g.addColorStop(0, '#72212c');
    g.addColorStop(0.62, '#5a1822');
    g.addColorStop(0.82, '#7a1f2a');
    g.addColorStop(1, '#3a0e15');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, w * 0.44, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#f6e3b4';
    ctx.beginPath();
    ctx.arc(cx, cy, w * 0.39, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#1f5a3d';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(cx, cy, w * 0.34, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const x = cx + Math.cos(a) * w * 0.415;
      const y = cy + Math.sin(a) * w * 0.415;
      ctx.fillStyle = i % 2 === 0 ? '#f6c453' : '#e7d4a4';
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    // central snowflake-star
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = '#f6c453';
    ctx.lineWidth = 5;
    for (let i = 0; i < 8; i++) {
      ctx.rotate(Math.PI / 4);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, w * 0.22);
      ctx.moveTo(0, w * 0.12);
      ctx.lineTo(w * 0.04, w * 0.16);
      ctx.moveTo(0, w * 0.12);
      ctx.lineTo(-w * 0.04, w * 0.16);
      ctx.stroke();
    }
    ctx.restore();
  });
}

function makeWindowTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(512, 640, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#071128');
    g.addColorStop(0.55, '#1a3568');
    g.addColorStop(1, '#3e6095');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // stars
    let seed = 421;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 55; i++) {
      ctx.fillStyle = `rgba(235,244,255,${0.35 + rnd() * 0.6})`;
      ctx.beginPath();
      ctx.arc(rnd() * w, rnd() * h * 0.55, 1 + rnd() * 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    // moon
    const mg = ctx.createRadialGradient(w * 0.72, h * 0.2, 2, w * 0.72, h * 0.2, 70);
    mg.addColorStop(0, 'rgba(220,235,255,0.85)');
    mg.addColorStop(1, 'rgba(220,235,255,0)');
    ctx.fillStyle = mg;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#e9f2ff';
    ctx.beginPath();
    ctx.arc(w * 0.72, h * 0.2, 26, 0, Math.PI * 2);
    ctx.fill();
    // far hills
    ctx.fillStyle = '#2c4a7b';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.76);
    ctx.quadraticCurveTo(w * 0.3, h * 0.64, w * 0.56, h * 0.76);
    ctx.quadraticCurveTo(w * 0.8, h * 0.68, w, h * 0.78);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
    // trees
    const drawPine = (x: number, base: number, ht: number) => {
      ctx.fillStyle = '#0b2230';
      ctx.beginPath();
      ctx.moveTo(x, base - ht);
      ctx.lineTo(x + ht * 0.3, base - ht * 0.45);
      ctx.lineTo(x + ht * 0.18, base - ht * 0.45);
      ctx.lineTo(x + ht * 0.42, base);
      ctx.lineTo(x - ht * 0.42, base);
      ctx.lineTo(x - ht * 0.18, base - ht * 0.45);
      ctx.lineTo(x - ht * 0.3, base - ht * 0.45);
      ctx.closePath();
      ctx.fill();
    };
    drawPine(w * 0.18, h * 0.88, 190);
    drawPine(w * 0.36, h * 0.9, 140);
    drawPine(w * 0.86, h * 0.9, 170);
    // snow
    ctx.fillStyle = '#dce9fb';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.86);
    ctx.quadraticCurveTo(w * 0.5, h * 0.78, w, h * 0.88);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 45; i++) {
      ctx.beginPath();
      ctx.arc(rnd() * w, rnd() * h, 1 + rnd() * 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

/* ------------------------------------------------------------------ */
/* Fireplace                                                           */
/* ------------------------------------------------------------------ */

function Stocking({ x, color }: { x: number; color: string }) {
  return (
    <group position={[x, 2.92, 0.62]}>
      <mesh position={[0, -0.06, 0]}>
        <boxGeometry args={[0.3, 0.13, 0.07]} />
        <meshStandardMaterial color="#f5efe2" roughness={0.85} />
      </mesh>
      <mesh position={[0, -0.32, 0]}>
        <boxGeometry args={[0.24, 0.44, 0.07]} />
        <meshStandardMaterial color={color} roughness={0.75} />
      </mesh>
      <mesh position={[0.08, -0.56, 0]}>
        <boxGeometry args={[0.42, 0.2, 0.08]} />
        <meshStandardMaterial color={color} roughness={0.75} />
      </mesh>
      <mesh position={[0.27, -0.57, 0]}>
        <sphereGeometry args={[0.11, 12, 10]} />
        <meshStandardMaterial color={color} roughness={0.75} />
      </mesh>
      <mesh position={[-0.07, 0.06, 0]}>
        <torusGeometry args={[0.035, 0.011, 8, 16]} />
        <meshStandardMaterial color="#f6c453" metalness={0.9} roughness={0.25} />
      </mesh>
    </group>
  );
}

function Fireplace() {
  const brick = useMemo(makeBrickTexture, []);
  const fireLight = useRef<THREE.PointLight>(null);
  const flames = useRef<THREE.Group>(null);
  const glowRef = useRef<THREE.SpriteMaterial>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (fireLight.current) {
      fireLight.current.intensity = 34 + Math.sin(t * 9.3) * 5 + Math.sin(t * 17.7) * 3;
    }
    if (glowRef.current) glowRef.current.opacity = 0.55 + Math.sin(t * 8.1) * 0.08;
    if (flames.current) {
      flames.current.children.forEach((child, i) => {
        const k = 0.82 + 0.28 * Math.sin(t * (6 + i * 1.1) + i * 2.3);
        child.scale.y = k;
        child.rotation.z = Math.sin(t * 3.1 + i * 1.7) * 0.08;
      });
    }
  });

  const flamePositions: Array<[number, number, number, number, string]> = [
    [-0.28, 0.62, 0.54, 0.5, '#ff8f2e'],
    [0.02, 0.66, 0.55, 0.68, '#ff9d32'],
    [0.3, 0.62, 0.54, 0.48, '#ff8126'],
    [-0.1, 0.58, 0.58, 0.42, '#ffd56a'],
    [0.2, 0.58, 0.58, 0.38, '#ffdf83'],
  ];

  return (
    <group position={[4.75, 0, -6.95]}>
      {/* chimney breast + pillars */}
      <mesh position={[0, 6.15, 0.22]}>
        <boxGeometry args={[2.45, 6.1, 0.48]} />
        <meshStandardMaterial map={brick} roughness={0.92} metalness={0.02} />
      </mesh>
      {[-0.98, 0.98].map((x) => (
        <mesh key={x} position={[x, 1.5, 0.36]}>
          <boxGeometry args={[0.56, 3.0, 0.72]} />
          <meshStandardMaterial map={brick} roughness={0.92} metalness={0.02} />
        </mesh>
      ))}
      <mesh position={[0, 1.45, 0.14]}>
        <boxGeometry args={[1.5, 2.5, 0.3]} />
        <meshStandardMaterial color="#120b08" roughness={0.95} />
      </mesh>
      {/* mantel */}
      <mesh position={[0, 3.08, 0.48]}>
        <boxGeometry args={[3.15, 0.26, 1.02]} />
        <meshStandardMaterial color="#4b2c18" roughness={0.55} metalness={0.05} />
      </mesh>
      <mesh position={[0, 2.88, 0.44]}>
        <boxGeometry args={[2.75, 0.14, 0.88]} />
        <meshStandardMaterial color="#321b0e" roughness={0.6} />
      </mesh>
      {/* hearth */}
      <mesh position={[0, 0.09, 0.85]}>
        <boxGeometry args={[3.5, 0.18, 1.85]} />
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
      {/* glow + flames */}
      <sprite position={[0, 1.0, 0.75]} scale={[2.7, 2.7, 1]}>
        <spriteMaterial
          ref={glowRef}
          map={glowTexture()}
          color="#ff8a35"
          transparent
          opacity={0.55}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
      <group ref={flames}>
        {flamePositions.map(([x, y, z, s, color], i) => (
          <mesh key={i} position={[x, y, z]} scale={[1, 1, 1]}>
            <coneGeometry args={[0.13 * (s + 0.4) * 0.55, s, 9]} />
            <meshBasicMaterial color={color} transparent opacity={0.9} toneMapped={false} depthWrite={false} />
          </mesh>
        ))}
      </group>
      <pointLight
        ref={fireLight}
        position={[0, 1.15, 1.15]}
        color="#ff8f3c"
        intensity={34}
        distance={14}
        decay={2}
      />
      {/* mantel garland */}
      {Array.from({ length: 15 }, (_, i) => {
        const t = i / 14;
        const x = -1.3 + t * 2.6;
        const y = 3.24 - Math.sin(t * Math.PI) * 0.16 + Math.sin(t * Math.PI * 5) * 0.03;
        return (
          <mesh key={i} position={[x, y, 0.9 - Math.sin(t * Math.PI) * 0.08]}>
            <sphereGeometry args={[0.11 - Math.abs(t - 0.5) * 0.045, 8, 7]} />
            <meshStandardMaterial color={i % 3 === 0 ? '#1c5a3c' : '#12452d'} roughness={0.85} />
          </mesh>
        );
      })}
      {[-1.25, -0.75, -0.25, 0.25, 0.75, 1.25].map((x, i) => (
        <group key={i} position={[x, 3.26 - Math.cos((x / 1.3) * 1.2) * 0.03, 1.0]}>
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
        <group key={i} position={[x, 3.33, 0.55]}>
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
      {/* framed royal crest above mantel */}
      <group position={[0, 5.55, 0.5]}>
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
        <mesh position={[0, 0, 0.06]}>
          <planeGeometry args={[1.68, 1.68]} />
          <CrestPainting />
        </mesh>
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
      <Nutcracker position={[-1.32, 0.2, 1.18]} rotationY={0.15} />
      {/* wall sconces around crest */}
      {[-1.45, 1.45].map((x, i) => (
        <group key={i} position={[x, 5.5, 0.45]}>
          <mesh position={[0, 0, 0.05]}>
            <boxGeometry args={[0.12, 0.34, 0.08]} />
            <meshStandardMaterial color="#d9a441" metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.22, 0.16]}>
            <cylinderGeometry args={[0.045, 0.06, 0.18, 10]} />
            <meshStandardMaterial color="#f3e6ca" roughness={0.7} />
          </mesh>
          <sprite position={[0, 0.38, 0.18]} scale={[0.8, 0.8, 1]}>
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
          <pointLight position={[0, 0.4, 0.4]} color="#ffcf8a" intensity={9} distance={6} decay={2} />
        </group>
      ))}
    </group>
  );
}

function CrestPainting() {
  const texture = useTexture('/clan/crest-festive.webp');
  return (
    <meshStandardMaterial
      map={texture}
      roughness={0.5}
      metalness={0.15}
      emissive="#ffffff"
      emissiveMap={texture}
      emissiveIntensity={0.22}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Window, walls, toys, mini tree                                      */
/* ------------------------------------------------------------------ */

function WindowView() {
  const viewTexture = useMemo(makeWindowTexture, []);
  return (
    <group position={[-4.95, 6.15, -6.94]}>
      <mesh>
        <planeGeometry args={[2.2, 3.25]} />
        <meshBasicMaterial map={viewTexture} toneMapped={false} />
      </mesh>
      {/* frame */}
      {[
        [0, 1.68, 2.5, 0.16],
        [0, -1.68, 2.5, 0.16],
        [-1.17, 0, 0.16, 3.5],
        [1.17, 0, 0.16, 3.5],
      ].map(([x, y, w, h], i) => (
        <mesh key={i} position={[x, y, 0.06]}>
          <boxGeometry args={[w, h, 0.16]} />
          <meshStandardMaterial color="#3a2112" roughness={0.6} />
        </mesh>
      ))}
      <mesh position={[0, 0, 0.07]}>
        <boxGeometry args={[0.07, 3.3, 0.08]} />
        <meshStandardMaterial color="#3a2112" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.55, 0.07]}>
        <boxGeometry args={[2.25, 0.07, 0.08]} />
        <meshStandardMaterial color="#3a2112" roughness={0.6} />
      </mesh>
      <mesh position={[0, -0.55, 0.07]}>
        <boxGeometry args={[2.25, 0.07, 0.08]} />
        <meshStandardMaterial color="#3a2112" roughness={0.6} />
      </mesh>
      {/* snow sill */}
      <mesh position={[0, -1.74, 0.16]}>
        <boxGeometry args={[2.65, 0.12, 0.4]} />
        <meshStandardMaterial color="#3a2112" roughness={0.6} />
      </mesh>
      {/* curtains */}
      {[-1.42, 1.42].map((x, i) => (
        <group key={i} position={[x, 0.25, 0.2]}>
          <mesh>
            <boxGeometry args={[0.48, 3.5, 0.12]} />
            <meshStandardMaterial color="#7a1d28" roughness={0.85} />
          </mesh>
          <mesh position={[i === 0 ? 0.16 : -0.16, 0.15, 0.07]}>
            <boxGeometry args={[0.16, 0.16, 0.08]} />
            <meshStandardMaterial color="#e2b04a" metalness={0.7} roughness={0.3} />
          </mesh>
        </group>
      ))}
      <pointLight position={[0, 0.2, 1.0]} color="#9fc4ff" intensity={6} distance={9} decay={2} />
    </group>
  );
}

function Nutcracker({ position, rotationY = 0 }: { position: [number, number, number]; rotationY?: number }) {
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

function ToyTrain({ position, rotationY }: { position: [number, number, number]; rotationY: number }) {
  return (
    <group position={position} rotation-y={rotationY} scale={1.05}>
      {/* engine */}
      <mesh position={[0, 0.16, 0]}>
        <boxGeometry args={[0.36, 0.16, 0.18]} />
        <meshStandardMaterial color="#1f5c9e" roughness={0.45} metalness={0.25} />
      </mesh>
      <mesh position={[-0.09, 0.3, 0]}>
        <boxGeometry args={[0.17, 0.17, 0.17]} />
        <meshStandardMaterial color="#b32c38" roughness={0.45} />
      </mesh>
      <mesh position={[0.11, 0.3, 0]}>
        <cylinderGeometry args={[0.04, 0.05, 0.16, 10]} />
        <meshStandardMaterial color="#e2b04a" metalness={0.7} roughness={0.3} />
      </mesh>
      {[-0.12, 0.1].map((x) => (
        <mesh key={x} position={[x, 0.07, 0.09]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.055, 0.055, 0.035, 12]} />
          <meshStandardMaterial color="#e2b04a" metalness={0.6} roughness={0.35} />
        </mesh>
      ))}
      {/* wagon with gift */}
      <mesh position={[0.42, 0.14, 0]}>
        <boxGeometry args={[0.28, 0.12, 0.17]} />
        <meshStandardMaterial color="#1f7a5a" roughness={0.5} />
      </mesh>
      <mesh position={[0.42, 0.2, 0.08]}>
        <cylinderGeometry args={[0.12, 0.12, 0.03, 16]} />
        <meshStandardMaterial color="#e2b04a" metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[0.42, 0.25, 0]}>
        <boxGeometry args={[0.14, 0.12, 0.14]} />
        <meshStandardMaterial color="#c73d49" roughness={0.5} />
      </mesh>
      {[0.34, 0.5].map((x) => (
        <mesh key={x} position={[x, 0.07, 0.09]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.04, 0.04, 0.03, 10]} />
          <meshStandardMaterial color="#e2b04a" metalness={0.6} roughness={0.35} />
        </mesh>
      ))}
    </group>
  );
}

function ToyDoll({ position, color }: { position: [number, number, number]; color: string }) {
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

function SideShelf() {
  const shelfY = [2.6, 4.2, 5.8];
  return (
    <group>
      {shelfY.map((y) => (
        <group key={y}>
          <mesh position={[8.38, y, -2.4]}>
            <boxGeometry args={[0.55, 0.12, 3.2]} />
            <meshStandardMaterial color="#4a2c18" roughness={0.6} />
          </mesh>
          {[-3.5, -1.3].map((z) => (
            <mesh key={z} position={[8.55, y - 0.25, z]}>
              <boxGeometry args={[0.12, 0.4, 0.12]} />
              <meshStandardMaterial color="#2f1a0d" roughness={0.7} />
            </mesh>
          ))}
        </group>
      ))}
      {/* toys on shelves, facing into the room */}
      <Nutcracker position={[8.2, 2.66, -3.35]} rotationY={-Math.PI / 2} />
      <ToyTrain position={[8.18, 4.26, -2.85]} rotationY={-Math.PI / 2} />
      <ToyDoll position={[8.2, 4.26, -1.75]} color="#b32c38" />
      <ToyDoll position={[8.2, 4.26, -1.42]} color="#1f6a4b" />
      <mesh position={[8.2, 5.92, -3.15]}>
        <boxGeometry args={[0.3, 0.3, 0.3]} />
        <meshStandardMaterial color="#c73d49" roughness={0.5} />
      </mesh>
      <mesh position={[8.2, 5.92, -3.15]}>
        <boxGeometry args={[0.32, 0.07, 0.32]} />
        <meshStandardMaterial color="#f6c453" metalness={0.7} roughness={0.3} />
      </mesh>
      <ToyDoll position={[8.2, 5.86, -2.35]} color="#3d6bb5" />
      <Nutcracker position={[8.2, 5.66, -1.65]} rotationY={-Math.PI / 2} />
    </group>
  );
}

function MiniStar({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Mesh>(null);
  const geometry = useMemo(() => makeStarGeometry(0.52, 0.22, 0.16), []);
  useFrame(({ clock, camera }) => {
    if (!ref.current) return;
    ref.current.quaternion.copy(camera.quaternion);
    ref.current.rotateZ(Math.sin(clock.elapsedTime * 0.9) * 0.14);
  });
  return (
    <group position={position} scale={0.62}>
      <pointLight color="#ffd27a" intensity={12} distance={8} decay={2} />
      <sprite scale={[3.4, 3.4, 1]}>
        <spriteMaterial
          map={glowTexture()}
          color="#ffc56b"
          transparent
          opacity={0.45}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
      <mesh ref={ref} geometry={geometry}>
        <meshStandardMaterial
          color="#ffe39b"
          emissive="#ffb347"
          emissiveIntensity={2.1}
          metalness={0.55}
          roughness={0.22}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

function MiniGift({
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
      <mesh>
        <boxGeometry args={size} />
        <meshStandardMaterial color={color} roughness={0.55} metalness={0.1} />
      </mesh>
      <mesh>
        <boxGeometry args={[w * 0.18, h + 0.012, d + 0.012]} />
        <meshStandardMaterial color={ribbon} roughness={0.3} metalness={0.7} />
      </mesh>
      <mesh>
        <boxGeometry args={[w + 0.012, h + 0.012, d * 0.18]} />
        <meshStandardMaterial color={ribbon} roughness={0.3} metalness={0.7} />
      </mesh>
    </group>
  );
}

function MiniTreeScene() {
  const decor = useMemo(() => {
    const colors = ['#f6c453', '#e7575d', '#8fd8ff', '#3ddc97', '#ff9ee0', '#f6c453'];
    return Array.from({ length: 22 }, (_, i) => {
      const k = i + 1;
      const frac = (k * 0.6180339887498949) % 1;
      const angle = k * 2.399963229728653;
      const y = 1.55 + frac * 4.6;
      const r = treeSurfaceRadius(y) + 0.25;
      return {
        pos: [Math.cos(angle) * r, y, Math.sin(angle) * r] as [number, number, number],
        color: colors[i % colors.length],
        size: 0.13 + (i % 3) * 0.025,
      };
    });
  }, []);

  return (
    <group position={[-5.15, 0, -4.25]} scale={0.54}>
      <DetailedTree withNeedles={false} />
      <TreeTrunk />
      <FairyLights />
      <MiniStar position={[0, 7.55, 0]} />
      {decor.map((d, i) => (
        <group key={i} position={d.pos}>
          <mesh>
            <sphereGeometry args={[d.size, 16, 14]} />
            <meshStandardMaterial
              color={d.color}
              roughness={0.2}
              metalness={0.4}
              emissive={d.color}
              emissiveIntensity={0.3}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function FloorAndWalls() {
  const wallTexture = useMemo(makeWoodWallTexture, []);
  const rugTexture = useMemo(makeRugTexture, []);
  const columns = useMemo(() => {
    const list: Array<{ x: number; color: string }> = [];
    const colors = ['#4b2e1b', '#553522', '#432917', '#5a3a25', '#4e311d'];
    const count = 10;
    for (let i = 0; i < count; i++) {
      list.push({ x: -7.65 + i * 1.7, color: colors[i % colors.length] });
    }
    return list;
  }, []);

  return (
    <group>
      {/* plank floor */}
      {columns.map((col, i) => (
        <mesh key={i} position={[col.x, -0.05, -0.8]}>
          <boxGeometry args={[1.66, 0.1, 12.8]} />
          <meshStandardMaterial color={col.color} roughness={0.62} metalness={0.04} />
        </mesh>
      ))}
      {/* rug under the main tree */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.022, 0]}>
        <circleGeometry args={[3.35, 64]} />
        <meshStandardMaterial map={rugTexture} roughness={0.9} />
      </mesh>
      {/* back wall */}
      <mesh position={[0, 4.7, -7.15]}>
        <boxGeometry args={[17.8, 9.4, 0.3]} />
        <meshStandardMaterial map={wallTexture} roughness={0.82} />
      </mesh>
      {/* side walls */}
      {[-8.85, 8.85].map((x, i) => (
        <mesh key={i} position={[x, 4.7, -1.2]}>
          <boxGeometry args={[0.3, 9.4, 12.2]} />
          <meshStandardMaterial map={wallTexture} roughness={0.82} />
        </mesh>
      ))}
      {/* ceiling + beams */}
      <mesh position={[0, 9.35, -1.0]}>
        <boxGeometry args={[17.8, 0.25, 12.2]} />
        <meshStandardMaterial color="#2a180c" roughness={0.9} />
      </mesh>
      {[-6.5, -3.25, 0, 3.25, 6.5].map((x) => (
        <mesh key={x} position={[x, 9.12, -1.0]}>
          <boxGeometry args={[0.3, 0.32, 12.2]} />
          <meshStandardMaterial color="#321d0e" roughness={0.85} />
        </mesh>
      ))}
      <mesh position={[0, 9.12, -4.4]}>
        <boxGeometry args={[17.6, 0.3, 0.3]} />
        <meshStandardMaterial color="#321d0e" roughness={0.85} />
      </mesh>
      {/* wall pilasters */}
      {[-7.9, -2.2, 2.2, 7.9].map((x) => (
        <mesh key={x} position={[x, 4.65, -6.92]}>
          <boxGeometry args={[0.32, 9.3, 0.18]} />
          <meshStandardMaterial color="#2c190d" roughness={0.85} />
        </mesh>
      ))}
      {/* baseboards */}
      <mesh position={[0, 0.2, -6.92]}>
        <boxGeometry args={[17.6, 0.4, 0.16]} />
        <meshStandardMaterial color="#2a170c" roughness={0.8} />
      </mesh>
      {/* wall rail */}
      <mesh position={[0, 3.3, -6.95]}>
        <boxGeometry args={[17.6, 0.16, 0.12]} />
        <meshStandardMaterial color="#2f1b0e" roughness={0.8} />
      </mesh>
      {/* garland swags along the top of the back wall */}
      {[-5.2, 0, 5.2].map((cx, idx) => {
        const pts: THREE.Vector3[] = [];
        for (let i = 0; i <= 12; i++) {
          const t = i / 12;
          const x = cx - 2.4 + t * 4.8;
          const y = 8.45 - Math.sin(t * Math.PI) * 0.55;
          pts.push(new THREE.Vector3(x, y, -6.8));
        }
        const curve = new THREE.CatmullRomCurve3(pts);
        return (
          <group key={idx}>
            <mesh>
              <tubeGeometry args={[curve, 24, 0.11, 8, false]} />
              <meshStandardMaterial color="#164530" roughness={0.85} />
            </mesh>
            {[0.2, 0.4, 0.6, 0.8].map((t, i) => {
              const p = curve.getPoint(t);
              return (
                <mesh key={i} position={[p.x, p.y - 0.14, p.z + 0.06]}>
                  <sphereGeometry args={[0.075, 10, 10]} />
                  <meshStandardMaterial
                    color={['#d93c45', '#f6c453', '#3cb8e6'][(i + idx) % 3]}
                    roughness={0.25}
                    metalness={0.4}
                    emissive={['#d93c45', '#f6c453', '#3cb8e6'][(i + idx) % 3]}
                    emissiveIntensity={0.32}
                  />
                </mesh>
              );
            })}
          </group>
        );
      })}
    </group>
  );
}

function Wreath() {
  return (
    <group position={[-8.64, 5.8, -1.2]} rotation-y={Math.PI / 2}>
      <mesh>
        <torusGeometry args={[0.5, 0.14, 12, 36]} />
        <meshStandardMaterial color="#154b33" roughness={0.82} />
      </mesh>
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0.12]}>
            <sphereGeometry args={[0.06, 9, 9]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? '#d93c45' : '#f6c453'}
              roughness={0.25}
              metalness={0.4}
              emissive={i % 2 === 0 ? '#d93c45' : '#f6c453'}
              emissiveIntensity={0.3}
            />
          </mesh>
        );
      })}
      <mesh position={[0, -0.5, 0.15]} rotation-z={Math.PI / 4}>
        <boxGeometry args={[0.26, 0.26, 0.08]} />
        <meshStandardMaterial color="#c9283a" roughness={0.55} />
      </mesh>
      <mesh position={[0, -0.5, 0.15]} rotation-z={-Math.PI / 4}>
        <boxGeometry args={[0.26, 0.26, 0.08]} />
        <meshStandardMaterial color="#c9283a" roughness={0.55} />
      </mesh>
    </group>
  );
}

function BackShelf() {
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

function FloorToys() {
  return (
    <group>
      <MiniGift
        position={[-5.35, 0.22, -3.35]}
        size={[0.5, 0.44, 0.5]}
        color="#b9313f"
        ribbon="#f6c453"
        rotationY={0.3}
      />
      <MiniGift
        position={[-4.55, 0.17, -3.45]}
        size={[0.42, 0.34, 0.42]}
        color="#1f7a5a"
        ribbon="#f3d9a4"
        rotationY={-0.5}
      />
      <MiniGift
        position={[-5.75, 0.15, -3.9]}
        size={[0.36, 0.3, 0.36]}
        color="#5b4aa8"
        ribbon="#f6c453"
        rotationY={0.5}
      />
      <MiniGift
        position={[-3.85, 0.14, -4.3]}
        size={[0.34, 0.28, 0.34]}
        color="#d7a13a"
        ribbon="#a52d3b"
        rotationY={0.1}
      />
      <ToyTrain position={[-3.15, 0.08, 1.15]} rotationY={0.75} />
      <ToyDoll position={[-2.35, 0.1, 2.15]} color="#c73d49" />
      <ToyDoll position={[2.35, 0.1, 1.25]} color="#1f6a4b" />
    </group>
  );
}

function WarmLighting() {
  return (
    <group>
      <pointLight position={[-5.0, 4.6, -3.0]} color="#ffd7a0" intensity={10} distance={10} decay={2} />
      <pointLight position={[6.6, 4.2, -3.0]} color="#ffd2a0" intensity={12} distance={11} decay={2} />
      <pointLight position={[0, 7.3, 1.2]} color="#ffd9a8" intensity={18} distance={16} decay={2} />
      <pointLight position={[0, 3.3, -6.2]} color="#7aa7e8" intensity={8} distance={10} decay={2} />
    </group>
  );
}

export default function CozyRoom() {
  return (
    <group>
      <FloorAndWalls />
      <WindowView />
      <Fireplace />
      <MiniTreeScene />
      <SideShelf />
      <BackShelf />
      <Wreath />
      <FloorToys />
      <WarmLighting />
    </group>
  );
}

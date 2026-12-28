import * as THREE from 'three';
import { glowTexture, lampConeTexture } from './textures/lightTextures';

export function NGlow({
  x,
  y,
  z,
  color,
  size = 0.5,
  opacity = 0.5,
}: {
  x: number;
  y: number;
  z: number;
  color: string;
  size?: number;
  opacity?: number;
}) {
  return (
    <sprite position={[x, y, z]} scale={[size, size, 1]}>
      <spriteMaterial
        map={glowTexture()}
        color={color}
        transparent
        opacity={opacity}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </sprite>
  );
}

export function NCandle({ x, y, z, scale = 1 }: { x: number; y: number; z: number; scale?: number }) {
  return (
    <group position={[x, y, z]} scale={scale}>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.05, 0.056, 0.12, 12, 1, true]} />
        <meshStandardMaterial color="#c9a26a" roughness={0.18} metalness={0.15} transparent opacity={0.5} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.055, 0]}>
        <cylinderGeometry args={[0.034, 0.038, 0.09, 10]} />
        <meshStandardMaterial color="#f0e3c6" roughness={0.55} emissive="#7a5a22" emissiveIntensity={0.45} />
      </mesh>
      <mesh position={[0, 0.125, 0]}>
        <sphereGeometry args={[0.02, 8, 6]} />
        <meshBasicMaterial color="#ffd27a" toneMapped={false} />
      </mesh>
      <NGlow x={0} y={0.14} z={0} color="#ffb84d" size={0.46} opacity={0.55} />
    </group>
  );
}

function NLamp({
  x,
  z,
  y = 4.6,
  top = 6.35,
  shade = '#1f3a2e',
  color = '#ffcf8a',
  size = 1,
}: {
  x: number;
  z: number;
  y?: number;
  top?: number;
  shade?: string;
  color?: string;
  size?: number;
}) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, (y + top) / 2 + 0.16, 0]}>
        <cylinderGeometry args={[0.012, 0.012, Math.max(0.1, top - y - 0.1), 5]} />
        <meshStandardMaterial color="#0d0a08" roughness={0.7} />
      </mesh>
      <mesh position={[0, y + 0.07, 0]}>
        <coneGeometry args={[0.31 * size, 0.36 * size, 22, 1, true]} />
        <meshStandardMaterial color={shade} roughness={0.45} metalness={0.3} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, y - 0.045, 0]}>
        <sphereGeometry args={[0.072 * size, 12, 10]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
      {/* soft haze cone under the shade */}
      <mesh position={[0, y - 0.08 - (y - 0.3) / 2, 0]} renderOrder={1}>
        <coneGeometry args={[1.5 * size, y - 0.3, 20, 1, true]} />
        <meshBasicMaterial
          map={lampConeTexture()}
          color={color}
          transparent
          opacity={0.12}
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
      <NGlow x={0} y={y - 0.06} z={0} color={color} size={0.92 * size} opacity={0.5} />
    </group>
  );
}

export function NLightingV2() {
  return (
    <group>
      <ambientLight intensity={0.15} color="#ffd7b0" />
      <hemisphereLight args={['#ffd7a3', '#140c07', 0.2]} />
      <pointLight position={[-0.5, 4.4, 1.6]} intensity={17} distance={13} decay={2} color="#ffc98a" />
      <pointLight position={[-4.7, 4.3, -2.3]} intensity={15} distance={11} decay={2} color="#ffb25c" />
      <pointLight position={[3.7, 4.4, 1.0]} intensity={14} distance={11} decay={2} color="#ffb970" />
      <pointLight position={[4.8, 4.45, -4.9]} intensity={16} distance={10} decay={2} color="#ffc47a" />
      <pointLight position={[-7.6, 4.0, -3.8]} intensity={10} distance={8} decay={2} color="#ffcf85" />
      <pointLight position={[7.6, 4.1, -0.8]} intensity={8} distance={8} decay={2} color="#ffc17a" />
      <pointLight position={[1.8, 2.2, -5.3]} intensity={6} distance={5.5} decay={2} color="#ffd18a" />
      <NLamp x={-4.7} z={-2.3} y={4.5} shade="#21453a" />
      <NLamp x={-0.4} z={1.4} y={4.6} shade="#1d3f33" />
      <NLamp x={3.7} z={1.0} y={4.7} shade="#3a2a20" />
      <NLamp x={2.2} z={-2.7} y={4.55} shade="#1d3f33" />
      <NLamp x={4.2} z={-4.1} y={4.4} top={5.9} shade="#1f3a2e" size={0.9} />
      <NLamp x={6.8} z={-4.1} y={4.4} top={5.9} shade="#1f3a2e" size={0.9} />
    </group>
  );
}

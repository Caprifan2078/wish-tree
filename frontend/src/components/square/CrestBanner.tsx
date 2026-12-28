import { useTexture } from '@react-three/drei';
import { useMemo } from 'react';
import * as THREE from 'three';

export function CrestBadgeMaterial() {
  const tex = useTexture('/clan/ornament-festive.webp');
  return (
    <meshStandardMaterial
      map={tex}
      transparent
      alphaTest={0.35}
      roughness={0.5}
      emissive="#ffffff"
      emissiveMap={tex}
      emissiveIntensity={0.3}
    />
  );
}

export function CrestBanner({
  position,
  rotationY = 0,
  scale = 1,
  cloth = '#8e1c2a',
  crest = '/clan/ornament-festive.webp',
  wallMount = false,
}: {
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
  cloth?: string;
  crest?: string;
  wallMount?: boolean;
}) {
  const tex = useTexture(crest);
  const clothGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.62, 0);
    shape.lineTo(0.62, 0);
    shape.lineTo(0.62, -1.9);
    shape.lineTo(0, -1.55);
    shape.lineTo(-0.62, -1.9);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.04, bevelEnabled: false });
    geo.translate(0, 0, -0.02);
    return geo;
  }, []);
  const crestMat = (
    <meshStandardMaterial
      map={tex}
      transparent
      alphaTest={0.35}
      roughness={0.45}
      emissive="#ffffff"
      emissiveMap={tex}
      emissiveIntensity={0.28}
    />
  );
  if (wallMount) {
    return (
      <group position={position} rotation-y={rotationY} scale={scale}>
        {/* wall brackets + rod */}
        {[-0.72, 0.72].map((x) => (
          <mesh key={x} position={[x, 0.03, 0.0]}>
            <boxGeometry args={[0.075, 0.11, 0.16]} />
            <meshStandardMaterial color="#2f2620" metalness={0.45} roughness={0.55} />
          </mesh>
        ))}
        <mesh position={[0, 0.03, 0.04]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.035, 0.035, 1.58, 10]} />
          <meshStandardMaterial color="#e2b04a" metalness={0.8} roughness={0.3} />
        </mesh>
        {/* cloth hangs in front of the rod; hem bar clamps the top edge */}
        <mesh position={[0, -0.01, 0.07]} geometry={clothGeo}>
          <meshStandardMaterial color={cloth} roughness={0.85} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.02, 0.1]}>
          <boxGeometry args={[1.3, 0.07, 0.05]} />
          <meshStandardMaterial color="#e2b04a" metalness={0.8} roughness={0.3} />
        </mesh>
        {/* crest floats a clear margin in front of the cloth (no z-fight, no poke-through) */}
        <mesh position={[0, -0.66, 0.125]}>
          <circleGeometry args={[0.43, 36]} />
          {crestMat}
        </mesh>
      </group>
    );
  }
  return (
    <group position={position} rotation-y={rotationY} scale={scale}>
      {/* pole sits behind the cloth so it never cuts through the crest */}
      <mesh position={[0, 2.0, -0.1]}>
        <cylinderGeometry args={[0.055, 0.075, 4.0, 12]} />
        <meshStandardMaterial color="#3a2413" roughness={0.75} />
      </mesh>
      <mesh position={[0, 4.04, -0.1]}>
        <sphereGeometry args={[0.12, 14, 12]} />
        <meshStandardMaterial color="#e2b04a" metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh position={[0, 3.96, -0.03]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.035, 0.035, 1.6, 10]} />
        <meshStandardMaterial color="#e2b04a" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[0, 3.9, 0]} geometry={clothGeo}>
        <meshStandardMaterial color={cloth} roughness={0.85} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 3.9, 0.045]}>
        <boxGeometry args={[1.3, 0.08, 0.05]} />
        <meshStandardMaterial color="#e2b04a" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[0, 3.25, 0.045]}>
        <circleGeometry args={[0.43, 36]} />
        {crestMat}
      </mesh>
    </group>
  );
}

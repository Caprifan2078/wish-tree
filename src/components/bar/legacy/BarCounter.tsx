import * as THREE from 'three';
import { SunflowerVase } from '../decor/SunflowerVase';
import { GarlicSculpture } from './Furniture';

function BarCounter() {
  return (
    <group position={[6.75, 0, 0]}>
      {/* teal panelled front counter */}
      <mesh position={[-1.35, 0.53, -5.12]}>
        <boxGeometry args={[6.0, 1.06, 0.66]} />
        <meshStandardMaterial color="#155048" roughness={0.46} metalness={0.08} />
      </mesh>
      <mesh position={[-1.35, 0.07, -5.12]}>
        <boxGeometry args={[6.12, 0.14, 0.78]} />
        <meshStandardMaterial color="#07130f" roughness={0.7} />
      </mesh>
      {[-3.7, -2.47, -1.24, -0.01, 1.22].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.54, -4.782]}>
            <boxGeometry args={[1.04, 0.66, 0.028]} />
            <meshStandardMaterial color="#0d3a34" roughness={0.55} />
          </mesh>
          <mesh position={[x, 0.54, -4.762]}>
            <boxGeometry args={[0.92, 0.54, 0.03]} />
            <meshStandardMaterial color="#1b5d54" roughness={0.46} />
          </mesh>
          {/* small black coat hook like on the real bar front */}
          <mesh position={[x + 0.62, 0.9, -4.74]} rotation-x={0.25}>
            <boxGeometry args={[0.05, 0.14, 0.05]} />
            <meshStandardMaterial color="#161211" roughness={0.4} metalness={0.45} />
          </mesh>
        </group>
      ))}
      {/* polished wooden top + brass edge rail */}
      <mesh position={[-1.35, 1.1, -5.12]}>
        <boxGeometry args={[6.34, 0.1, 0.98]} />
        <meshStandardMaterial color="#6b4526" roughness={0.3} metalness={0.16} />
      </mesh>
      <mesh position={[-1.35, 1.04, -4.64]}>
        <boxGeometry args={[6.2, 0.07, 0.09]} />
        <meshStandardMaterial color="#8a5a2f" roughness={0.35} />
      </mesh>
      <mesh position={[-1.35, 0.25, -4.55]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.034, 0.034, 5.95, 10]} />
        <meshStandardMaterial color="#c9973f" metalness={0.9} roughness={0.3} />
      </mesh>
      {[-3.85, -1.35, 1.15].map((x) => (
        <mesh key={x} position={[x, 0.25, -4.67]}>
          <boxGeometry args={[0.05, 0.05, 0.26]} />
          <meshStandardMaterial color="#c9973f" metalness={0.9} roughness={0.3} />
        </mesh>
      ))}
      {/* beer taps */}
      {[-3.55, -3.0, -2.45, -1.9].map((x, i) => (
        <group key={x} position={[x, 1.15, -5.0]}>
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.024, 0.032, 0.42, 8]} />
            <meshStandardMaterial color="#c9973f" metalness={0.9} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.42, 0.13]} rotation-x={-0.5}>
            <boxGeometry args={[0.055, 0.055, 0.34]} />
            <meshStandardMaterial color={i % 2 ? '#b33a2a' : '#1d1d1d'} roughness={0.5} />
          </mesh>
        </group>
      ))}
      <SunflowerVase x={-1.2} y={1.15} z={-5.18} />
      {/* cake stand / cups */}
      <mesh position={[-0.3, 1.17, -5.28]}>
        <cylinderGeometry args={[0.2, 0.2, 0.035, 18]} />
        <meshStandardMaterial color="#d9c7a5" roughness={0.5} />
      </mesh>
      <mesh position={[-0.3, 1.25, -5.28]}>
        <cylinderGeometry args={[0.22, 0.18, 0.13, 18, 1, true]} />
        <meshStandardMaterial color="#e9dcc4" roughness={0.4} transparent opacity={0.5} side={THREE.DoubleSide} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0.04, 1.19 + i * 0.045, -5.56]}>
          <cylinderGeometry args={[0.055, 0.045, 0.05, 12]} />
          <meshStandardMaterial color="#e9e1d2" roughness={0.5} />
        </mesh>
      ))}
      {/* coffee machine */}
      <mesh position={[0.5, 1.44, -5.45]}>
        <boxGeometry args={[0.66, 0.55, 0.44]} />
        <meshStandardMaterial color="#35261c" roughness={0.4} metalness={0.35} />
      </mesh>
      <mesh position={[0.5, 1.43, -5.22]}>
        <planeGeometry args={[0.38, 0.2]} />
        <meshBasicMaterial color="#f0c060" toneMapped={false} />
      </mesh>
      <mesh position={[0.5, 1.19, -5.25]}>
        <boxGeometry args={[0.5, 0.05, 0.3]} />
        <meshStandardMaterial color="#1c1512" roughness={0.5} metalness={0.3} />
      </mesh>
      {/* white garlic sculptures at the bar end */}
      {[1.04, 1.36, 1.68].map((x, i) => (
        <GarlicSculpture key={x} x={x} y={1.15} z={-5.22 - (i % 2) * 0.08} scale={0.98} />
      ))}
    </group>
  );
}

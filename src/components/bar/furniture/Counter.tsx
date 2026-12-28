import * as THREE from 'three';
import { SunflowerVase } from '../decor/SunflowerVase';
import { NMug } from './Drinkware';
import { useNWood } from './wood';

/* ---------------------------- counter ----------------------------- */
export function NCounter() {
  const topMat = useNWood('#d6ad82', 0.3);
  const teal = '#103a2d';
  return (
    <group>
      {/* teal panelled counter front */}
      <mesh position={[5.4, 0.56, -5.06]}>
        <boxGeometry args={[5.95, 1.1, 0.62]} />
        <meshStandardMaterial color={teal} roughness={0.5} metalness={0.05} />
      </mesh>
      <mesh position={[5.4, 0.075, -5.05]}>
        <boxGeometry args={[6.05, 0.15, 0.7]} />
        <meshStandardMaterial color="#07130f" roughness={0.7} />
      </mesh>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const x = 2.9 + i * 1.0;
        return (
          <group key={i}>
            <mesh position={[x, 0.58, -4.738]}>
              <boxGeometry args={[0.88, 0.72, 0.035]} />
              <meshStandardMaterial color="#0a271d" roughness={0.58} />
            </mesh>
            <mesh position={[x, 0.58, -4.72]}>
              <boxGeometry args={[0.72, 0.58, 0.035]} />
              <meshStandardMaterial color="#1a5441" roughness={0.46} metalness={0.05} />
            </mesh>
          </group>
        );
      })}
      <mesh position={[5.4, 1.03, -4.72]}>
        <boxGeometry args={[5.92, 0.08, 0.07]} />
        <meshStandardMaterial color="#0d2f24" roughness={0.5} />
      </mesh>
      {/* polished wooden top with a rounded nose */}
      <mesh position={[5.4, 1.155, -5.02]} material={topMat}>
        <boxGeometry args={[6.32, 0.11, 1.0]} />
      </mesh>
      <mesh position={[5.4, 1.14, -4.52]} rotation-z={Math.PI / 2} material={topMat}>
        <cylinderGeometry args={[0.058, 0.058, 6.32, 12]} />
      </mesh>
      {/* brass foot rail */}
      <mesh position={[5.4, 0.25, -4.48]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.034, 0.034, 5.95, 10]} />
        <meshStandardMaterial color="#c9973f" metalness={0.9} roughness={0.28} />
      </mesh>
      {[2.9, 4.1, 5.4, 6.7, 7.9].map((x) => (
        <mesh key={x} position={[x, 0.25, -4.58]}>
          <boxGeometry args={[0.05, 0.05, 0.26]} />
          <meshStandardMaterial color="#c9973f" metalness={0.9} roughness={0.28} />
        </mesh>
      ))}
      {/* beer taps */}
      {[3.25, 3.6, 3.95, 4.3].map((x, i) => (
        <group key={x} position={[x, 1.21, -5.0]}>
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.026, 0.036, 0.4, 10]} />
            <meshStandardMaterial color="#c9973f" metalness={0.9} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.43, 0.05]} rotation-x={0.7}>
            <cylinderGeometry args={[0.02, 0.032, 0.26, 8]} />
            <meshStandardMaterial color={i % 2 ? '#8f2a22' : '#1d1a17'} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.43, 0.17]}>
            <sphereGeometry args={[0.036, 8, 6]} />
            <meshStandardMaterial color={i % 2 ? '#b83a2c' : '#2c2824'} roughness={0.45} />
          </mesh>
        </group>
      ))}
      {/* mugs */}
      <NMug x={5.05} y={1.21} z={-4.94} rotY={-0.4} />
      <NMug x={5.32} y={1.21} z={-5.06} rotY={0.3} />
      <NMug x={5.58} y={1.21} z={-4.92} rotY={0.9} />
      {/* sunflowers in a vase */}
      <SunflowerVase x={4.7} y={1.21} z={-5.06} />
      {/* coffee machine */}
      <group position={[6.4, 1.21, -5.25]}>
        <mesh position={[0, 0.24, 0]}>
          <boxGeometry args={[0.5, 0.48, 0.42]} />
          <meshStandardMaterial color="#2f2721" roughness={0.35} metalness={0.45} />
        </mesh>
        <mesh position={[0, 0.18, 0.215]}>
          <boxGeometry args={[0.4, 0.2, 0.03]} />
          <meshStandardMaterial color="#171310" roughness={0.35} metalness={0.5} />
        </mesh>
        <mesh position={[0, 0.13, 0.3]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.035, 0.03, 0.12, 10]} />
          <meshStandardMaterial color="#b8bfc5" metalness={0.85} roughness={0.25} />
        </mesh>
        <mesh position={[0.13, 0.15, 0.36]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.018, 0.022, 0.24, 8]} />
          <meshStandardMaterial color="#1a1512" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.5, 0]}>
          <boxGeometry args={[0.52, 0.04, 0.44]} />
          <meshStandardMaterial color="#4a4038" roughness={0.3} metalness={0.5} />
        </mesh>
        {[-0.14, 0, 0.14].map((x) => (
          <mesh key={x} position={[x, 0.55, 0.02]}>
            <cylinderGeometry args={[0.045, 0.036, 0.07, 12]} />
            <meshStandardMaterial color="#e6dcc4" roughness={0.4} />
          </mesh>
        ))}
        <mesh position={[-0.175, 0.3, 0.216]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.035, 0.035, 0.02, 14]} />
          <meshStandardMaterial color="#c9c2b2" roughness={0.25} metalness={0.6} />
        </mesh>
      </group>
      {/* fruit bowl */}
      <group position={[7.28, 1.21, -5.02]}>
        <mesh position={[0, 0.04, 0]} scale={[1, 0.5, 1]}>
          <sphereGeometry args={[0.22, 16, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
          <meshStandardMaterial color="#4a2e18" roughness={0.5} side={THREE.DoubleSide} />
        </mesh>
        {[
          [-0.09, 0.09, 0.02, '#b23a2a'],
          [0.02, 0.11, -0.05, '#d98a2a'],
          [0.1, 0.09, 0.04, '#8aa03a'],
          [-0.02, 0.12, 0.07, '#c4502e'],
        ].map(([fx, fy, fz, fc], i) => (
          <mesh key={i} position={[fx as number, fy as number, fz as number]}>
            <sphereGeometry args={[0.065, 12, 10]} />
            <meshStandardMaterial color={fc as string} roughness={0.55} />
          </mesh>
        ))}
      </group>
      {/* bar mats */}
      <mesh position={[3.78, 1.216, -4.88]}>
        <boxGeometry args={[1.36, 0.012, 0.38]} />
        <meshStandardMaterial color="#15130f" roughness={0.85} />
      </mesh>
    </group>
  );
}

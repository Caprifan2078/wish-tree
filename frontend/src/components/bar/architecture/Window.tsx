import { useMemo } from 'react';
import { NCyl } from '../furniture/Cylinder';
import { canvasTexture } from '../textures/canvasTexture';
import { nDrawNightGlass } from '../textures/nightGlass';

/* ---------------------------- windows ----------------------------- */
export function NWindow({ z }: { z: number }) {
  const tex = useMemo(() => canvasTexture('n-night-window', 512, 1024, nDrawNightGlass), []);
  const green = '#14392c';
  return (
    <group position={[8.6, 0, z]} rotation-y={-Math.PI / 2}>
      <mesh position={[0, 3.1, 0.02]}>
        <planeGeometry args={[2.06, 3.14]} />
        <meshBasicMaterial map={tex} transparent alphaTest={0.02} toneMapped={false} />
      </mesh>
      {[-1.03, 1.03].map((lx) => (
        <mesh key={lx} position={[lx, 2.6, 0.06]}>
          <boxGeometry args={[0.11, 2.14, 0.18]} />
          <meshStandardMaterial color="#231710" roughness={0.62} />
        </mesh>
      ))}
      <mesh position={[0, 1.5, 0.14]}>
        <boxGeometry args={[2.36, 0.09, 0.42]} />
        <meshStandardMaterial color="#2e1d12" roughness={0.52} />
      </mesh>
      {/* snow gathered on the outside of the sill */}
      <mesh position={[0, 1.56, 0.06]}>
        <boxGeometry args={[2.0, 0.045, 0.12]} />
        <meshStandardMaterial color="#d3dceb" roughness={0.9} emissive="#2a3650" emissiveIntensity={0.2} />
      </mesh>
      <mesh position={[0, 3.66, 0.06]}>
        <torusGeometry args={[1.03, 0.062, 8, 30, Math.PI]} />
        <meshStandardMaterial color="#231710" roughness={0.62} />
      </mesh>
      <mesh position={[0, 4.68, 0.2]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.03, 0.03, 2.94, 10]} />
        <meshStandardMaterial color="#3a2a1a" roughness={0.4} metalness={0.4} />
      </mesh>
      {[-1.47, 1.47].map((lx) => (
        <mesh key={lx} position={[lx, 4.68, 0.2]}>
          <sphereGeometry args={[0.06, 10, 8]} />
          <meshStandardMaterial color="#b8893f" roughness={0.3} metalness={0.7} />
        </mesh>
      ))}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.74, 0, 0.2]}>
          {[-0.1, 0, 0.1].map((dx, i) => (
            <group key={i}>
              <NCyl
                a={[dx * 0.5 + side * 0.02, 4.66, 0]}
                b={[dx, 2.72, 0.03]}
                r={0.085}
                r2={0.12}
                color={i === 1 ? '#1b4838' : green}
                rough={0.92}
              />
              <NCyl
                a={[dx, 2.72, 0.03]}
                b={[dx * 2.0 + side * 0.05, 1.56, 0.08]}
                r={0.11}
                r2={0.075}
                color={i === 1 ? '#1b4838' : green}
                rough={0.92}
              />
            </group>
          ))}
          <mesh position={[side * -0.02, 2.72, 0.05]} rotation-x={Math.PI / 2}>
            <torusGeometry args={[0.155, 0.022, 8, 16]} />
            <meshStandardMaterial color="#c9983f" roughness={0.3} metalness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

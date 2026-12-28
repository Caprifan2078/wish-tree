import * as THREE from 'three';
import { CrownEmblem } from './CrownEmblem';
import { TsarArmor } from './TsarArmor';
import { TsarHead } from './TsarHead';
import { GOLD, RED, RED_DARK, WOOD } from './materials';

export function TsarDais() {
  return (
    <group position={[-5.25, 0, -5.55]} rotation-y={0.2} scale={1.16}>
      {/* dais + steps + red carpet */}
      <mesh position={[0, 0.14, 0]}>
        <boxGeometry args={[2.55, 0.28, 2.05]} />
        <meshStandardMaterial color="#3b2010" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.08, 1.25]}>
        <boxGeometry args={[2.3, 0.16, 0.55]} />
        <meshStandardMaterial color="#3b2010" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.292, 0.2]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[1.45, 1.85]} />
        <meshStandardMaterial color="#8e1c2a" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.297, 0.2]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[1.3, 1.7]} />
        <meshStandardMaterial color="#761622" roughness={0.86} />
      </mesh>
      {[-0.72, 0.72].map((x) => (
        <mesh key={x} position={[x, 0.3, 1.36]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[0.09, 1.9]} />
          <meshPhysicalMaterial {...GOLD} />
        </mesh>
      ))}

      {/* canopy poles, crown drape and tassels */}
      {[-1.28, 1.28].map((x) => (
        <group key={x} position={[x, 0, -0.6]}>
          <mesh position={[0, 2.0, 0]}>
            <cylinderGeometry args={[0.065, 0.08, 3.85, 14]} />
            <meshPhysicalMaterial {...GOLD} />
          </mesh>
          <mesh position={[0, 0.12, 0]}>
            <cylinderGeometry args={[0.14, 0.18, 0.24, 14]} />
            <meshStandardMaterial {...WOOD} />
          </mesh>
          <mesh position={[0, 3.98, 0]}>
            <sphereGeometry args={[0.12, 16, 12]} />
            <meshPhysicalMaterial {...GOLD} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 3.82, -0.6]}>
        <boxGeometry args={[2.75, 0.2, 0.8]} />
        <meshStandardMaterial {...RED} />
      </mesh>
      <mesh position={[0, 3.62, 0.42]} rotation-x={0.18}>
        <boxGeometry args={[2.62, 0.06, 2.08]} />
        <meshStandardMaterial color="#8e1c2a" roughness={0.82} side={THREE.DoubleSide} />
      </mesh>
      {/* scalloped canopy valance */}
      {Array.from({ length: 9 }, (_, i) => (
        <mesh key={i} position={[-1.28 + i * 0.32, 3.4, 1.42]}>
          <sphereGeometry args={[0.17, 12, 10]} />
          <meshStandardMaterial color="#9b2030" roughness={0.84} />
        </mesh>
      ))}
      {[-1.1, -0.55, 0, 0.55, 1.1].map((x, i) => (
        <mesh key={i} position={[x, 3.16, 1.47]}>
          <coneGeometry args={[0.055, 0.24, 8]} />
          <meshPhysicalMaterial {...GOLD} />
        </mesh>
      ))}

      {/* throne + seated tsar (reference: red tabard with golden sun, plate armour, kettle helmet, poleaxe) */}
      <group position={[0, 0.28, -0.08]}>
        {/* throne base */}
        {[-0.48, 0.48].map((x) => (
          <mesh key={x} position={[x, 0.18, 0.3]}>
            <boxGeometry args={[0.18, 0.45, 0.16]} />
            <meshStandardMaterial {...WOOD} />
          </mesh>
        ))}
        <mesh position={[0, 0.42, 0]}>
          <boxGeometry args={[1.18, 0.2, 0.9]} />
          <meshStandardMaterial {...WOOD} />
        </mesh>
        <mesh position={[0, 0.5, 0.01]}>
          <boxGeometry args={[1.22, 0.05, 0.94]} />
          <meshPhysicalMaterial {...GOLD} />
        </mesh>
        <mesh position={[0, 0.57, 0.02]}>
          <boxGeometry args={[0.9, 0.1, 0.72]} />
          <meshStandardMaterial {...RED} />
        </mesh>
        {/* tall back */}
        <mesh position={[0, 1.36, -0.46]}>
          <boxGeometry args={[1.18, 1.86, 0.18]} />
          <meshStandardMaterial {...WOOD} />
        </mesh>
        <mesh position={[0, 1.36, -0.355]}>
          <boxGeometry args={[0.86, 1.38, 0.05]} />
          <meshStandardMaterial {...RED_DARK} />
        </mesh>
        {/* gilt frame strips on back */}
        {[
          [0, 2.26, 1.22, 0.1],
          [0, 0.46, 1.22, 0.1],
          [-0.57, 1.36, 0.1, 1.86],
          [0.57, 1.36, 0.1, 1.86],
        ].map(([x, y, w, h], i) => (
          <mesh key={i} position={[x, y, -0.31]}>
            <boxGeometry args={[w, h, 0.07]} />
            <meshPhysicalMaterial {...GOLD} />
          </mesh>
        ))}
        {/* gilt crown crest above the throne */}
        <CrownEmblem position={[0, 2.5, -0.36]} scale={2.15} />
        {/* armrests */}
        {[-0.64, 0.64].map((x) => (
          <group key={x}>
            <mesh position={[x, 0.78, 0]}>
              <boxGeometry args={[0.16, 0.72, 0.92]} />
              <meshStandardMaterial {...WOOD} />
            </mesh>
            <mesh position={[x, 1.16, 0.02]} rotation-x={Math.PI / 2}>
              <cylinderGeometry args={[0.1, 0.1, 0.98, 18]} />
              <meshStandardMaterial {...RED} />
            </mesh>
            <mesh position={[x, 1.16, 0.51]} rotation-x={Math.PI / 2}>
              <torusGeometry args={[0.075, 0.014, 8, 22]} />
              <meshPhysicalMaterial {...GOLD} />
            </mesh>
            <mesh position={[x, 0.58, 0.37]}>
              <sphereGeometry args={[0.052, 14, 12]} />
              <meshPhysicalMaterial {...GOLD} />
            </mesh>
          </group>
        ))}
        <TsarArmor />
        <TsarHead />
      </group>

      <pointLight position={[0, 2.4, 1.4]} color="#ffcf8a" intensity={14} distance={9} decay={2} />
    </group>
  );
}

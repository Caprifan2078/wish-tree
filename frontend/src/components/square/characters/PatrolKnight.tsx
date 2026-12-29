import { useTexture } from '@react-three/drei';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useAttachedFrame } from '../../scene/useAttachedFrame';
import StaticMerge from '../../StaticMerge';
import { CrownEmblem } from '../tsar/CrownEmblem';

function ShieldFace({ crest, radius = 0.27 }: { crest: string; radius?: number }) {
  const tex = useTexture(crest);
  return (
    <mesh position={[0, 0, 0.041]}>
      <circleGeometry args={[radius, 36]} />
      <meshStandardMaterial
        map={tex}
        transparent
        alphaTest={0.35}
        roughness={0.42}
        metalness={0.12}
        emissive="#ffffff"
        emissiveMap={tex}
        emissiveIntensity={0.24}
      />
    </mesh>
  );
}

/* Shared circular patrol: all knights loop endlessly around the tree in one column.
   Evenly spaced phases keep them apart and the radius clears the dais, gifts, Tsar,
   stalls, lanterns, barrels and banners, so nobody clips through an object. */
const PATROL_RADIUS = 5.25;
const PATROL_OMEGA = 0.14;
type KnightWeapon = 'poleaxe' | 'sword' | 'mace' | 'halberd';

/** Midpoint, Euler and length of a Y-axis cylinder stretched from a to b. */
function limbLink(a: [number, number, number], b: [number, number, number]) {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const dir = vb.clone().sub(va);
  const len = dir.length();
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  const euler = new THREE.Euler().setFromQuaternion(quat);
  return {
    pos: [mid.x, mid.y, mid.z] as [number, number, number],
    rot: [euler.x, euler.y, euler.z] as [number, number, number],
    len,
  };
}

export function Knight({
  phase,
  weapon,
  cloth,
  accent,
  plume,
  crest = '/clan/ornament-crest.webp',
  scale = 1.22,
}: {
  phase: number;
  weapon: KnightWeapon;
  cloth: string;
  accent: string;
  plume?: string;
  crest?: string;
  scale?: number;
}) {
  const group = useRef<THREE.Group>(null);
  const legL = useRef<THREE.Group>(null);
  const legR = useRef<THREE.Group>(null);
  const torso = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);

  const axeGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0.015, 0.15);
    shape.lineTo(0.24, 0.24);
    shape.quadraticCurveTo(0.35, 0.05, 0.26, -0.16);
    shape.lineTo(0.02, -0.09);
    shape.lineTo(0.015, 0.15);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 1,
    });
    geo.translate(0, 0, -0.02);
    return geo;
  }, []);
  useEffect(() => () => axeGeo.dispose(), [axeGeo]);

  useAttachedFrame(({ clock }) => {
    const theta = clock.elapsedTime * PATROL_OMEGA + phase;
    const x = Math.cos(theta) * PATROL_RADIUS;
    const z = Math.sin(theta) * PATROL_RADIUS;
    const tx = -Math.sin(theta);
    const tz = Math.cos(theta);
    const stride = clock.elapsedTime * 4.4 + phase * 2.3;
    if (group.current) {
      group.current.position.set(x, 0.03 + Math.abs(Math.sin(stride)) * 0.04, z);
      group.current.rotation.y = Math.atan2(tx, tz);
    }
    const swing = Math.sin(stride) * 0.52;
    if (legL.current) legL.current.rotation.x = swing;
    if (legR.current) legR.current.rotation.x = -swing;
    if (torso.current) torso.current.rotation.z = Math.sin(stride) * 0.02;
    if (armL.current) armL.current.rotation.x = Math.sin(stride + 0.6) * 0.14;
  });

  const STEEL = { color: '#aab5c3', roughness: 0.33, metalness: 0.8, clearcoat: 0.3, clearcoatRoughness: 0.24 } as const;
  const STEEL_DARK = { color: '#6b7686', roughness: 0.44, metalness: 0.72 } as const;
  const STEEL_BRIGHT = { color: '#c8d2df', roughness: 0.24, metalness: 0.88 } as const;
  const MAIL = { color: '#59616e', roughness: 0.72, metalness: 0.45 } as const;
  const CLOTH = { color: cloth, roughness: 0.86, metalness: 0.03 } as const;
  const CLOTH_DARK = { color: accent, roughness: 0.8, metalness: 0.05 } as const;
  const TRIM = { color: accent, roughness: 0.32, metalness: 0.7 } as const;
  const LEATHER = { color: '#4a2b15', roughness: 0.8 } as const;
  const SKIN = { color: '#dca67e', roughness: 0.62 } as const;
  const PLUME = { color: plume ?? accent, roughness: 0.72, metalness: 0.02 } as const;

  const isPolearm = weapon === 'poleaxe' || weapon === 'halberd';

  // Right gauntlet closes on the actual shaft of whichever weapon is equipped.
  const grip: [number, number, number] = isPolearm ? [0.571, 1.02, 0.36] : weapon === 'mace' ? [0.5, 1.0, 0.36] : [0.5, 1.02, 0.36];
  const weaponRx = isPolearm ? 0 : weapon === 'mace' ? -0.1 : -0.12;
  const weaponRz = isPolearm ? -0.07 : weapon === 'mace' ? -0.34 : -0.24;
  const armRShoulder: [number, number, number] = [0.36, 1.18, 0.02];
  const armRElbow: [number, number, number] = [0.47, 0.9, 0.1];
  const toGrip = new THREE.Vector3(...armRElbow).sub(new THREE.Vector3(...grip)).normalize();
  const armRWrist: [number, number, number] = [
    grip[0] + toGrip.x * 0.09,
    grip[1] + toGrip.y * 0.09,
    grip[2] + toGrip.z * 0.09,
  ];
  const upperR = limbLink(armRShoulder, armRElbow);
  const foreR = limbLink(armRElbow, armRWrist);
  const cuffR = limbLink(armRWrist, grip);
  // Left arm hangs free, relative to its shoulder pivot so it can swing in useFrame.
  const elbowLRel: [number, number, number] = [-0.1, -0.22, 0.04];
  const wristLRel: [number, number, number] = [-0.05, -0.44, 0.1];
  const handLRel: [number, number, number] = [-0.04, -0.53, 0.13];
  const upperL = limbLink([0, 0, 0], elbowLRel);
  const foreL = limbLink(elbowLRel, wristLRel);
  const cuffL = limbLink(wristLRel, handLRel);

  return (
    <group ref={group} scale={scale} userData={{ noMerge: true }}>
      {/* plate legs */}
      {[
        { ref: legL, x: -0.14 },
        { ref: legR, x: 0.14 },
      ].map(({ ref, x }, i) => (
        <group key={i} ref={ref} position={[x, 0.74, 0]}>
          <StaticMerge>
            <mesh position={[0, -0.18, 0]}>
              <cylinderGeometry args={[0.1, 0.085, 0.38, 14]} />
              <meshPhysicalMaterial {...STEEL_DARK} />
            </mesh>
            <mesh position={[0, -0.38, 0.035]}>
              <sphereGeometry args={[0.105, 14, 12]} />
              <meshPhysicalMaterial {...STEEL} />
            </mesh>
            <mesh position={[0, -0.57, 0]}>
              <cylinderGeometry args={[0.085, 0.072, 0.36, 14]} />
              <meshPhysicalMaterial {...STEEL} />
            </mesh>
            <mesh position={[0, -0.75, 0.07]}>
              <boxGeometry args={[0.16, 0.12, 0.3]} />
              <meshPhysicalMaterial color="#8f9aa9" roughness={0.38} metalness={0.78} />
            </mesh>
          </StaticMerge>
        </group>
      ))}

      <group ref={torso}>
        <StaticMerge>
        {/* cuirass */}
        <mesh position={[0, 1.03, 0]}>
          <cylinderGeometry args={[0.245, 0.285, 0.56, 20]} />
          <meshPhysicalMaterial {...STEEL} />
        </mesh>
        <mesh position={[0, 1.2, 0.01]} scale={[1.08, 0.72, 0.9]}>
          <sphereGeometry args={[0.26, 20, 16]} />
          <meshPhysicalMaterial {...STEEL} />
        </mesh>
        <mesh position={[0, 1.3, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.15, 0.035, 10, 24]} />
          <meshPhysicalMaterial {...STEEL_DARK} />
        </mesh>
        {/* leather belt and buckle */}
        <mesh position={[0, 0.76, 0]}>
          <cylinderGeometry args={[0.295, 0.3, 0.095, 20]} />
          <meshStandardMaterial {...LEATHER} />
        </mesh>
        <mesh position={[0, 0.76, 0.295]}>
          <boxGeometry args={[0.1, 0.1, 0.04]} />
          <meshPhysicalMaterial {...TRIM} />
        </mesh>
        {/* tattered cloth skirt */}
        <mesh position={[0, 0.48, 0.24]}>
          <boxGeometry args={[0.3, 0.6, 0.035]} />
          <meshStandardMaterial {...CLOTH} />
        </mesh>
        <mesh position={[-0.21, 0.55, 0.11]} rotation-y={0.65}>
          <boxGeometry args={[0.17, 0.46, 0.03]} />
          <meshStandardMaterial {...CLOTH_DARK} />
        </mesh>
        <mesh position={[0.21, 0.55, 0.11]} rotation-y={-0.65}>
          <boxGeometry args={[0.17, 0.46, 0.03]} />
          <meshStandardMaterial {...CLOTH_DARK} />
        </mesh>
        <mesh position={[0, 0.48, -0.24]}>
          <boxGeometry args={[0.32, 0.58, 0.035]} />
          <meshStandardMaterial {...CLOTH_DARK} />
        </mesh>
        {[-0.16, -0.08, 0, 0.08, 0.16].map((x, i) => (
          <mesh key={i} position={[x, 0.15 - (i % 2) * 0.025, 0.24]}>
            <boxGeometry args={[0.045, 0.16 + (i % 2) * 0.06, 0.03]} />
            <meshStandardMaterial color={accent} roughness={0.6} metalness={0.25} />
          </mesh>
        ))}
        {/* tabard */}
        <mesh position={[0, 1.03, 0.235]}>
          <boxGeometry args={[0.34, 0.58, 0.045]} />
          <meshStandardMaterial {...CLOTH} />
        </mesh>
        {[-0.155, 0.155].map((x) => (
          <mesh key={x} position={[x, 1.03, 0.26]}>
            <boxGeometry args={[0.024, 0.58, 0.03]} />
            <meshPhysicalMaterial {...TRIM} />
          </mesh>
        ))}
        {/* tsar's golden crown coat of arms on the chest */}
        <CrownEmblem position={[0, 1.07, 0.265]} scale={0.6} />

        {/* pauldrons */}
        {[-0.34, 0.34].map((x) => (
          <group key={x}>
            <mesh position={[x, 1.23, 0]} scale={[1.15, 0.78, 1.05]}>
              <sphereGeometry args={[0.155, 18, 14]} />
              <meshPhysicalMaterial {...STEEL} />
            </mesh>
            <mesh position={[x * 1.12, 1.12, 0]} scale={[1.1, 0.5, 1.05]}>
              <sphereGeometry args={[0.155, 16, 12]} />
              <meshPhysicalMaterial {...STEEL_DARK} />
            </mesh>
          </group>
        ))}

        {/* left arm (free hand): sleeve → couter → vambrace → flared gauntlet */}
        <group ref={armL} position={[-0.36, 1.18, 0.02]} userData={{ noMerge: true }}>
          <StaticMerge>
            <mesh position={upperL.pos} rotation={upperL.rot}>
              <cylinderGeometry args={[0.072, 0.066, upperL.len + 0.04, 12]} />
              <meshPhysicalMaterial {...STEEL_DARK} />
            </mesh>
            <mesh position={elbowLRel}>
              <sphereGeometry args={[0.082, 14, 12]} />
              <meshPhysicalMaterial {...STEEL} />
            </mesh>
            <mesh position={foreL.pos} rotation={foreL.rot}>
              <cylinderGeometry args={[0.068, 0.062, foreL.len, 12]} />
              <meshPhysicalMaterial {...STEEL} />
            </mesh>
            <mesh position={cuffL.pos} rotation={cuffL.rot}>
              <cylinderGeometry args={[0.062, 0.088, cuffL.len, 12]} />
              <meshPhysicalMaterial color="#7c8797" roughness={0.4} metalness={0.72} />
            </mesh>
            <mesh position={handLRel} rotation={cuffL.rot}>
              <cylinderGeometry args={[0.086, 0.078, 0.12, 12]} />
              <meshPhysicalMaterial color="#7c8797" roughness={0.4} metalness={0.72} />
            </mesh>
            <mesh position={[handLRel[0], handLRel[1] - 0.055, handLRel[2] + 0.005]} rotation={cuffL.rot}>
              <boxGeometry args={[0.14, 0.055, 0.1]} />
              <meshPhysicalMaterial color="#6c7787" roughness={0.42} metalness={0.7} />
            </mesh>
          </StaticMerge>
        </group>

        {/* right arm: shoulder → couter → vambrace → gauntlet locked on the weapon shaft */}
        <mesh position={upperR.pos} rotation={upperR.rot}>
          <cylinderGeometry args={[0.072, 0.066, upperR.len + 0.04, 12]} />
          <meshPhysicalMaterial {...STEEL_DARK} />
        </mesh>
        <mesh position={armRElbow}>
          <sphereGeometry args={[0.09, 16, 12]} />
          <meshPhysicalMaterial {...STEEL} />
        </mesh>
        <mesh position={foreR.pos} rotation={foreR.rot}>
          <cylinderGeometry args={[0.068, 0.06, foreR.len, 12]} />
          <meshPhysicalMaterial {...STEEL} />
        </mesh>
        <mesh position={cuffR.pos} rotation={cuffR.rot}>
          <cylinderGeometry args={[0.06, 0.086, cuffR.len, 12]} />
          <meshPhysicalMaterial color="#7c8797" roughness={0.4} metalness={0.72} />
        </mesh>
        <group position={grip} rotation={[weaponRx, 0, weaponRz]}>
          <mesh>
            <cylinderGeometry args={[0.088, 0.092, 0.16, 14]} />
            <meshPhysicalMaterial color="#7c8797" roughness={0.38} metalness={0.74} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.075, 0.03, 10, 18]} />
            <meshPhysicalMaterial color="#6c7787" roughness={0.42} metalness={0.7} />
          </mesh>
          <mesh position={[-0.07, 0.045, 0.04]} rotation={[0.5, 0, 0.5]}>
            <capsuleGeometry args={[0.028, 0.07, 4, 8]} />
            <meshPhysicalMaterial color="#7c8797" roughness={0.4} metalness={0.72} />
          </mesh>
        </group>

        {/* weapon */}
        {isPolearm && (
          <group position={[0.5, 0, 0.36]} rotation-z={-0.07}>
            <mesh position={[0, 1.22, 0]}>
              <cylinderGeometry args={[0.027, 0.032, 2.36, 12]} />
              <meshStandardMaterial color="#a87b4b" roughness={0.72} />
            </mesh>
            {[0.68, 0.92, 1.82].map((y) => (
              <mesh key={y} position={[0, y, 0]}>
                <cylinderGeometry args={[0.037, 0.037, 0.06, 12]} />
                <meshPhysicalMaterial {...STEEL_DARK} />
              </mesh>
            ))}
            <mesh position={[0, 0.03, 0]}>
              <coneGeometry args={[0.036, 0.14, 8]} />
              <meshPhysicalMaterial {...STEEL_DARK} />
            </mesh>
            <mesh
              position={[0, 2.12, 0]}
              rotation-y={weapon === 'halberd' ? Math.PI : 0}
              geometry={axeGeo}
            >
              <meshPhysicalMaterial {...STEEL} />
            </mesh>
            <mesh position={[0, 2.14, 0]}>
              <coneGeometry args={[0.055, 0.36, 8]} />
              <meshPhysicalMaterial {...STEEL_BRIGHT} />
            </mesh>
            <mesh position={[-0.12, 2.08, 0]} rotation-z={Math.PI / 2}>
              <coneGeometry args={[0.04, 0.2, 8]} />
              <meshPhysicalMaterial {...STEEL_DARK} />
            </mesh>
            <mesh position={[0.06, 2.27, 0.02]}>
              <boxGeometry args={[0.06, 0.22, 0.025]} />
              <meshStandardMaterial color={accent} roughness={0.8} />
            </mesh>
          </group>
        )}

        {weapon === 'sword' && (
          <group position={[0.5, 1.02, 0.36]} rotation-z={-0.24} rotation-x={-0.12}>
            <mesh position={[0, 0.7, 0]}>
              <boxGeometry args={[0.085, 1.14, 0.03]} />
              <meshPhysicalMaterial {...STEEL_BRIGHT} />
            </mesh>
            <mesh position={[0, 0.11, 0]} rotation-y={Math.PI / 4}>
              <boxGeometry args={[0.075, 1.18, 0.034]} />
              <meshPhysicalMaterial {...STEEL_BRIGHT} />
            </mesh>
            <mesh position={[0, 1.31, 0]} rotation-y={Math.PI / 4}>
              <coneGeometry args={[0.062, 0.2, 4]} />
              <meshPhysicalMaterial {...STEEL_BRIGHT} />
            </mesh>
            <mesh position={[0, 0.1, 0]}>
              <boxGeometry args={[0.35, 0.055, 0.075]} />
              <meshPhysicalMaterial {...TRIM} />
            </mesh>
            <mesh position={[0, -0.05, 0]}>
              <cylinderGeometry args={[0.034, 0.038, 0.25, 10]} />
              <meshStandardMaterial {...LEATHER} />
            </mesh>
            <mesh position={[0, -0.21, 0]}>
              <sphereGeometry args={[0.062, 12, 10]} />
              <meshPhysicalMaterial {...TRIM} />
            </mesh>
          </group>
        )}

        {weapon === 'mace' && (
          <group position={[0.5, 1.0, 0.36]} rotation-z={-0.34} rotation-x={-0.1}>
            <mesh position={[0, 0.42, 0]}>
              <cylinderGeometry args={[0.036, 0.042, 1.0, 12]} />
              <meshStandardMaterial color="#5a3a22" roughness={0.7} />
            </mesh>
            {[0.08, 0.9].map((y) => (
              <mesh key={y} position={[0, y, 0]}>
                <cylinderGeometry args={[0.05, 0.05, 0.07, 12]} />
                <meshPhysicalMaterial {...TRIM} />
              </mesh>
            ))}
            <mesh position={[0, -0.12, 0]}>
              <sphereGeometry args={[0.065, 12, 10]} />
              <meshPhysicalMaterial {...TRIM} />
            </mesh>
            {/* heavy flanged mace head */}
            <group position={[0, 1.05, 0]}>
              <mesh>
                <sphereGeometry args={[0.15, 20, 16]} />
                <meshPhysicalMaterial color="#4f5866" roughness={0.36} metalness={0.82} />
              </mesh>
              {Array.from({ length: 8 }, (_, i) => {
                const a = (i / 8) * Math.PI * 2;
                return (
                  <mesh key={i} position={[Math.cos(a) * 0.17, 0, Math.sin(a) * 0.17]} rotation-y={-a}>
                    <boxGeometry args={[0.11, 0.36, 0.055]} />
                    <meshPhysicalMaterial color="#5c6675" roughness={0.34} metalness={0.84} />
                  </mesh>
                );
              })}
              <mesh position={[0, 0.23, 0]}>
                <coneGeometry args={[0.075, 0.24, 8]} />
                <meshPhysicalMaterial {...STEEL_BRIGHT} />
              </mesh>
              <mesh position={[0, -0.2, 0]}>
                <sphereGeometry args={[0.075, 12, 10]} />
                <meshPhysicalMaterial {...TRIM} />
              </mesh>
            </group>
          </group>
        )}

        {/* head */}
        <mesh position={[0, 1.4, 0]}>
          <cylinderGeometry args={[0.12, 0.15, 0.18, 16]} />
          <meshStandardMaterial {...MAIL} />
        </mesh>
        <mesh position={[0, 1.54, 0.025]}>
          <sphereGeometry args={[0.148, 24, 20]} />
          <meshStandardMaterial {...SKIN} />
        </mesh>
        {[-0.055, 0.055].map((x) => (
          <mesh key={x} position={[x, 1.57, 0.155]}>
            <sphereGeometry args={[0.018, 8, 8]} />
            <meshStandardMaterial color="#1b1714" roughness={0.5} />
          </mesh>
        ))}
        <mesh position={[0, 1.52, 0.17]}>
          <sphereGeometry args={[0.024, 10, 8]} />
          <meshStandardMaterial color="#c98c68" roughness={0.65} />
        </mesh>
        <mesh position={[0, 1.47, 0.14]}>
          <boxGeometry args={[0.11, 0.035, 0.04]} />
          <meshStandardMaterial color="#4b2c19" roughness={0.8} />
        </mesh>
        {/* kettle helmet + coloured plume */}
        <mesh position={[0, 1.665, 0.015]}>
          <cylinderGeometry args={[0.275, 0.29, 0.035, 32]} />
          <meshPhysicalMaterial {...STEEL} />
        </mesh>
        <mesh position={[0, 1.7, 0.015]} scale={[1, 0.82, 1]}>
          <sphereGeometry args={[0.17, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshPhysicalMaterial {...STEEL} />
        </mesh>
        <mesh position={[0, 1.84, -0.02]} rotation-x={-0.35} scale={[0.55, 1.0, 0.75]}>
          <coneGeometry args={[0.085, 0.34, 10]} />
          <meshStandardMaterial {...PLUME} />
        </mesh>
        </StaticMerge>
      </group>
    </group>
  );
}

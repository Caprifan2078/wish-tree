import { useFrame } from '@react-three/fiber';
import { type ReactNode, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { makeCanvasTexture } from './textures';

function Limb({
  a,
  b,
  r0,
  r1,
  children,
}: {
  a: [number, number, number];
  b: [number, number, number];
  r0: number;
  r1: number;
  children: ReactNode;
}) {
  const { pos, quat, len } = useMemo(() => {
    const va = new THREE.Vector3(...a);
    const vb = new THREE.Vector3(...b);
    const dir = vb.clone().sub(va);
    const len = dir.length();
    const pos = va.clone().add(vb).multiplyScalar(0.5);
    const quat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.clone().normalize(),
    );
    return { pos, quat, len };
  }, [a, b]);
  return (
    <mesh position={pos} quaternion={quat}>
      <cylinderGeometry args={[r0, r1, len, 16]} />
      {children}
    </mesh>
  );
}

let cachedLetterTex: THREE.CanvasTexture | null = null;
function letterTexture(): THREE.CanvasTexture {
  if (cachedLetterTex) return cachedLetterTex;
  cachedLetterTex = makeCanvasTexture(1024, 704, (ctx, w, h) => {
    // warm parchment with very short bold lettering: it must stay readable at 3D hand scale
    ctx.fillStyle = '#fbf0d8';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#b9945e';
    ctx.lineWidth = 18;
    ctx.strokeRect(24, 24, w - 48, h - 48);
    ctx.strokeStyle = 'rgba(140,96,48,0.55)';
    ctx.lineWidth = 5;
    ctx.strokeRect(52, 52, w - 104, h - 104);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#7a2214';
    ctx.font = 'bold 136px Georgia, serif';
    ctx.fillText('С НОВЫМ', w / 2, 275);
    ctx.fillText('ГОДОМ!', w / 2, 430);
    ctx.fillStyle = '#3a1b08';
    ctx.font = 'bold 76px Georgia, serif';
    ctx.fillText('★ ★ ★', w / 2, 570);
    // red wax seal
    ctx.fillStyle = '#a51f2b';
    ctx.beginPath();
    ctx.arc(w - 118, h - 118, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e2b04a';
    ctx.beginPath();
    ctx.arc(w - 118, h - 118, 24, 0, Math.PI * 2);
    ctx.fill();
  });
  cachedLetterTex.anisotropy = 8;
  return cachedLetterTex;
}

/** Chieftain (red-bearded Chivalry 2 infantryman reference) in a Ded Moroz costume reading wish letters in the armchair. */
export function DedMorozChieftain() {
  const headRef = useRef<THREE.Group>(null);
  const letterGroup = useRef<THREE.Group>(null);
  const tex = useMemo(letterTexture, []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (headRef.current) {
      headRef.current.rotation.x = 0.13 + Math.sin(t * 0.85) * 0.032;
      headRef.current.rotation.z = Math.sin(t * 0.5) * 0.02;
    }
    if (letterGroup.current) {
      letterGroup.current.rotation.x = -0.5 + Math.sin(t * 0.7) * 0.04;
    }
  });

  const RED = { color: '#b02231', roughness: 0.62, metalness: 0.03, clearcoat: 0.25, clearcoatRoughness: 0.4 } as const;
  const RED_DARK = { color: '#8b1825', roughness: 0.7, metalness: 0.02 } as const;
  const FUR = { color: '#f6f1e6', roughness: 0.92, metalness: 0 } as const;
  const SKIN = { color: '#f0c7a5', roughness: 0.58 } as const;
  const ROSE = { color: '#da8a7c', roughness: 0.7 } as const;
  const BEARD = { color: '#b84512', roughness: 0.84 } as const;
  const BEARD_LIGHT = { color: '#dd6a22', roughness: 0.82 } as const;
  const FROST = { color: '#f3d9c4', roughness: 0.86 } as const;
  const STEEL = { color: '#adb8c6', roughness: 0.32, metalness: 0.82, clearcoat: 0.35, clearcoatRoughness: 0.22 } as const;
  const STEEL_DARK = { color: '#6b7788', roughness: 0.42, metalness: 0.74 } as const;
  const DARK = { color: '#251810', roughness: 0.7 } as const;
  const BOOT = { color: '#2c1c13', roughness: 0.66 } as const;
  const GOLD = { color: '#f0bf4e', roughness: 0.25, metalness: 0.85, emissive: '#7a4a10', emissiveIntensity: 0.25 } as const;

  return (
    <group position={[0, 0, 0]}>
      {/* slim tailored coat torso (no round belly), front fur strip, belt */}
      <mesh position={[0, 1.17, -0.045]} scale={[1, 1, 0.78]}>
        <cylinderGeometry args={[0.255, 0.305, 0.58, 28]} />
        <meshPhysicalMaterial {...RED} />
      </mesh>
      <mesh position={[0, 1.34, 0.005]} scale={[1.03, 0.58, 0.82]}>
        <sphereGeometry args={[0.265, 24, 18]} />
        <meshPhysicalMaterial {...RED} />
      </mesh>
      {/* shoulder yoke and gold piping */}
      <mesh position={[0, 1.1, 0.185]}>
        <boxGeometry args={[0.095, 0.5, 0.045]} />
        <meshPhysicalMaterial {...FUR} />
      </mesh>
      <mesh position={[0, 1.385, 0.215]}>
        <sphereGeometry args={[0.035, 14, 12]} />
        <meshPhysicalMaterial {...GOLD} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.13, 1.24, 0.17]} rotation-z={side * 0.55} rotation-x={-0.14}>
          <boxGeometry args={[0.022, 0.42, 0.03]} />
          <meshPhysicalMaterial {...GOLD} />
        </mesh>
      ))}
      <mesh position={[0, 0.92, -0.045]} scale={[1, 1, 0.82]}>
        <cylinderGeometry args={[0.3, 0.315, 0.09, 28]} />
        <meshStandardMaterial color="#2a1a10" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.92, 0.205]}>
        <boxGeometry args={[0.135, 0.12, 0.045]} />
        <meshPhysicalMaterial {...GOLD} />
      </mesh>
      <mesh position={[0, 0.92, 0.232]}>
        <boxGeometry args={[0.07, 0.062, 0.02]} />
        <meshStandardMaterial color="#3b2414" roughness={0.55} />
      </mesh>
      {/* fur collar */}
      <mesh position={[0, 1.43, -0.03]} rotation-x={Math.PI / 2} scale={[1, 0.88, 1]}>
        <torusGeometry args={[0.235, 0.072, 12, 32]} />
        <meshPhysicalMaterial {...FUR} />
      </mesh>
      {/* red coat skirt draped over lap */}
      <mesh position={[0, 0.72, 0.19]} scale={[0.27, 0.2, 0.36]}>
        <sphereGeometry args={[1, 22, 18]} />
        <meshPhysicalMaterial {...RED} />
      </mesh>
      <mesh position={[0, 0.67, 0.45]}>
        <boxGeometry args={[0.54, 0.14, 0.09]} />
        <meshPhysicalMaterial {...FUR} />
      </mesh>
      {[-0.2, 0, 0.2].map((x) => (
        <mesh key={x} position={[x, 0.54, 0.425]}>
          <coneGeometry args={[0.06, 0.18, 10]} />
          <meshPhysicalMaterial {...FUR} />
        </mesh>
      ))}
      {/* legs and boots */}
      {[-0.17, 0.17].map((x) => (
        <group key={x}>
          <Limb a={[x, 0.7, 0.34]} b={[x, 0.38, 0.43]} r0={0.1} r1={0.085}>
            <meshStandardMaterial color="#3a2418" roughness={0.82} />
          </Limb>
          <mesh position={[x, 0.25, 0.47]}>
            <boxGeometry args={[0.2, 0.22, 0.34]} />
            <meshStandardMaterial {...BOOT} />
          </mesh>
          <mesh position={[x, 0.35, 0.6]}>
            <boxGeometry args={[0.2, 0.14, 0.18]} />
            <meshStandardMaterial {...BOOT} />
          </mesh>
        </group>
      ))}
      {/* slim arms holding letter */}
      {[-1, 1].map((side) => {
        const sx = side * 0.3;
        const ex = side * 0.355;
        const hx = side * 0.18;
        return (
          <group key={side}>
            <mesh position={[sx, 1.28, -0.035]}>
              <sphereGeometry args={[0.13, 18, 14]} />
              <meshPhysicalMaterial {...RED} />
            </mesh>
            <Limb a={[sx, 1.27, -0.035]} b={[ex, 1.03, 0.125]} r0={0.108} r1={0.092}>
              <meshPhysicalMaterial {...RED} />
            </Limb>
            <mesh position={[ex, 1.03, 0.125]}>
              <sphereGeometry args={[0.093, 16, 12]} />
              <meshPhysicalMaterial {...RED_DARK} />
            </mesh>
            <Limb a={[ex, 1.03, 0.125]} b={[hx, 0.995, 0.285]} r0={0.092} r1={0.08}>
              <meshPhysicalMaterial {...RED} />
            </Limb>
            <mesh position={[side * 0.228, 1.012, 0.24]} rotation-x={Math.PI / 2}>
              <torusGeometry args={[0.084, 0.038, 10, 24]} />
              <meshPhysicalMaterial {...FUR} />
            </mesh>
            <mesh position={[hx, 0.99, 0.305]} scale={[1, 0.86, 1.08]}>
              <sphereGeometry args={[0.06, 14, 12]} />
              <meshStandardMaterial {...SKIN} />
            </mesh>
            {/* thumb */}
            <mesh position={[hx - side * 0.045, 1.005, 0.335]} rotation-z={side * -0.5}>
              <sphereGeometry args={[0.024, 10, 8]} />
              <meshStandardMaterial {...SKIN} />
            </mesh>
          </group>
        );
      })}
      {/* steel chieftain pauldrons with gold rim over the Ded Moroz coat */}
      {[-0.305, 0.305].map((x) => (
        <group key={x}>
          <mesh position={[x, 1.32, -0.04]} scale={[1.14, 0.76, 1.04]}>
            <sphereGeometry args={[0.15, 18, 14]} />
            <meshPhysicalMaterial {...STEEL} />
          </mesh>
          <mesh position={[x * 1.1, 1.21, -0.035]} scale={[1.05, 0.5, 1.02]}>
            <sphereGeometry args={[0.14, 16, 12]} />
            <meshPhysicalMaterial {...STEEL_DARK} />
          </mesh>
          <mesh position={[x, 1.265, -0.04]} rotation-x={Math.PI / 2}>
            <torusGeometry args={[0.128, 0.019, 8, 26]} />
            <meshPhysicalMaterial {...GOLD} />
          </mesh>
        </group>
      ))}
      {/* wish letter */}
      <group ref={letterGroup} position={[0, 1.06, 0.36]} rotation-x={-0.5}>
        <mesh>
          <boxGeometry args={[0.52, 0.355, 0.014]} />
          <meshStandardMaterial
            map={tex}
            roughness={0.78}
            metalness={0}
            emissive="#ffffff"
            emissiveMap={tex}
            emissiveIntensity={0.42}
          />
        </mesh>
        <mesh position={[0, 0, -0.011]}>
          <boxGeometry args={[0.53, 0.365, 0.006]} />
          <meshStandardMaterial color="#d9c49b" roughness={0.9} />
        </mesh>
      </group>
      {/* head with ginger beard, round glasses and Ded Moroz hat */}
      <group ref={headRef} position={[0, 1.67, -0.06]} rotation-x={0.13}>
        {/* bright ginger hair back & shoulder-length side locks */}
        <mesh position={[0, 0.01, -0.09]} scale={[1.05, 1.0, 0.66]}>
          <sphereGeometry args={[0.2, 22, 18]} />
          <meshStandardMaterial {...BEARD} />
        </mesh>
        {[-0.165, 0.165].map((x) => (
          <group key={x}>
            <mesh position={[x, -0.04, -0.02]} scale={[0.65, 1.3, 0.8]}>
              <sphereGeometry args={[0.11, 16, 14]} />
              <meshStandardMaterial {...BEARD} />
            </mesh>
            <mesh position={[x * 1.08, -0.18, -0.01]} scale={[0.55, 1.25, 0.65]}>
              <sphereGeometry args={[0.095, 14, 12]} />
              <meshStandardMaterial {...BEARD_LIGHT} />
            </mesh>
          </group>
        ))}
        {/* face */}
        <mesh position={[0, 0.04, 0.015]} scale={[1, 1.06, 0.98]}>
          <sphereGeometry args={[0.19, 28, 24]} />
          <meshStandardMaterial {...SKIN} />
        </mesh>
        {[-0.18, 0.18].map((x) => (
          <mesh key={x} position={[x, 0.04, 0]} scale={[0.5, 0.9, 0.75]}>
            <sphereGeometry args={[0.06, 12, 10]} />
            <meshStandardMaterial {...SKIN} />
          </mesh>
        ))}
        {[-0.1, 0.1].map((x) => (
          <mesh key={x} position={[x, -0.02, 0.155]} scale={[1, 0.72, 0.38]}>
            <sphereGeometry args={[0.06, 12, 10]} />
            <meshStandardMaterial {...ROSE} transparent opacity={0.55} />
          </mesh>
        ))}
        <mesh position={[0, 0.02, 0.195]}>
          <sphereGeometry args={[0.045, 14, 12]} />
          <meshStandardMaterial {...ROSE} />
        </mesh>
        {/* friendly eyes looking down at the letter: whites, warm brown irises, pupils, catchlights */}
        {[-0.072, 0.072].map((x) => {
          const inward = x > 0 ? -1 : 1;
          return (
            <group key={x} position={[x, 0.058, 0.168]}>
              <mesh scale={[1.02, 0.72, 0.5]}>
                <sphereGeometry args={[0.036, 18, 14]} />
                <meshStandardMaterial color="#f6f0e4" roughness={0.34} />
              </mesh>
              <mesh position={[inward * 0.004, -0.004, 0.0195]}>
                <sphereGeometry args={[0.0175, 16, 14]} />
                <meshStandardMaterial color="#6a4227" roughness={0.3} />
              </mesh>
              <mesh position={[inward * 0.004, -0.005, 0.0305]}>
                <sphereGeometry args={[0.0098, 14, 12]} />
                <meshStandardMaterial color="#120d0a" roughness={0.2} />
              </mesh>
              <mesh position={[inward * 0.009, -0.011, 0.0375]}>
                <sphereGeometry args={[0.0038, 8, 8]} />
                <meshBasicMaterial color="#fffdf6" />
              </mesh>
            </group>
          );
        })}
        {/* thin gold reading glasses */}
        {[-0.072, 0.072].map((x) => (
          <mesh key={x} position={[x, 0.066, 0.2]}>
            <torusGeometry args={[0.06, 0.008, 8, 30]} />
            <meshPhysicalMaterial {...GOLD} />
          </mesh>
        ))}
        <mesh position={[0, 0.078, 0.205]} rotation-z={0.1}>
          <boxGeometry args={[0.052, 0.009, 0.012]} />
          <meshPhysicalMaterial {...GOLD} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.148, 0.072, 0.15]} rotation-y={side * 0.95}>
            <boxGeometry args={[0.11, 0.009, 0.01]} />
            <meshPhysicalMaterial {...GOLD} />
          </mesh>
        ))}
        {/* ginger eyebrows */}
        {[-0.078, 0.078].map((x) => (
          <mesh key={x} position={[x, 0.132, 0.186]} rotation-z={x > 0 ? -0.2 : 0.2}>
            <boxGeometry args={[0.078, 0.024, 0.022]} />
            <meshStandardMaterial {...BEARD_LIGHT} />
          </mesh>
        ))}
        {/* big bright ginger beard with frosted locks */}
        <mesh position={[0, -0.19, 0.1]} scale={[1.18, 1.42, 0.8]}>
          <sphereGeometry args={[0.18, 24, 20]} />
          <meshStandardMaterial {...BEARD} />
        </mesh>
        {[-0.125, 0.125].map((x) => (
          <mesh key={x} position={[x, -0.17, 0.1]} scale={[0.85, 1.3, 0.78]}>
            <sphereGeometry args={[0.12, 18, 14]} />
            <meshStandardMaterial {...BEARD} />
          </mesh>
        ))}
        {[-0.06, 0.06].map((x) => (
          <mesh key={x} position={[x, -0.31, 0.155]} scale={[0.55, 1.25, 0.5]}>
            <sphereGeometry args={[0.11, 16, 14]} />
            <meshStandardMaterial {...BEARD_LIGHT} />
          </mesh>
        ))}
        <mesh position={[0, -0.39, 0.08]} scale={[0.7, 1.4, 0.6]}>
          <sphereGeometry args={[0.13, 18, 14]} />
          <meshStandardMaterial {...BEARD} />
        </mesh>
        {[-0.09, -0.03, 0.03, 0.09].map((x, i) => (
          <mesh key={i} position={[x, -0.27 - (i === 1 || i === 2 ? 0.08 : 0), 0.18]} scale={[0.38, 1.35, 0.35]}>
            <sphereGeometry args={[0.06, 12, 10]} />
            <meshStandardMaterial {...(i === 1 ? FROST : BEARD_LIGHT)} />
          </mesh>
        ))}
        {/* moustache */}
        {[-0.06, 0.06].map((x) => (
          <mesh key={x} position={[x, -0.035, 0.195]} rotation-z={x > 0 ? -0.3 : 0.3} scale={[1.3, 0.58, 0.6]}>
            <sphereGeometry args={[0.062, 14, 12]} />
            <meshStandardMaterial {...BEARD_LIGHT} />
          </mesh>
        ))}
        {/* elegant Ded Moroz hat: plush fur brim, brocade crown bent back, snowflake brooch, fluffy pompom */}
        <group position={[0, 0.175, -0.005]} rotation-z={-0.05} rotation-x={0.04}>
          <mesh rotation-x={Math.PI / 2} scale={[1.05, 1, 0.98]}>
            <torusGeometry args={[0.176, 0.05, 14, 36]} />
            <meshPhysicalMaterial {...FUR} />
          </mesh>
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2;
            const r = i % 2 === 0 ? 0.045 : 0.036;
            return (
              <mesh
                key={i}
                position={[
                  Math.cos(a) * 0.177 * 1.04,
                  i % 2 === 0 ? 0.014 : 0.002,
                  Math.sin(a) * 0.177 * 0.96,
                ]}
              >
                <sphereGeometry args={[r, 12, 10]} />
                <meshPhysicalMaterial {...FUR} />
              </mesh>
            );
          })}
          {/* gold embroidered band around the crown */}
          <mesh position={[0, 0.058, 0]} rotation-x={Math.PI / 2} scale={[1, 0.94, 1]}>
            <torusGeometry args={[0.161, 0.014, 8, 36]} />
            <meshPhysicalMaterial {...GOLD} />
          </mesh>
          {/* crown lower section */}
          <mesh position={[0, 0.135, 0]} scale={[1, 1, 0.94]}>
            <cylinderGeometry args={[0.143, 0.172, 0.17, 28]} />
            <meshPhysicalMaterial {...RED} />
          </mesh>
          {/* bent middle section */}
          <mesh position={[0.032, 0.285, -0.012]} rotation-z={-0.38} scale={[1, 1, 0.94]}>
            <cylinderGeometry args={[0.098, 0.14, 0.17, 24]} />
            <meshPhysicalMaterial {...RED} />
          </mesh>
          {/* curved tip */}
          <mesh position={[0.148, 0.449, -0.03]} rotation-z={-0.78} rotation-x={0.06}>
            <coneGeometry args={[0.096, 0.24, 24]} />
            <meshPhysicalMaterial {...RED} />
          </mesh>
          {/* gold seam ring and little pearl buttons along the crown */}
          <mesh position={[0.006, 0.218, -0.006]} rotation-x={Math.PI / 2} rotation-z={-0.12} scale={[1, 0.94, 1]}>
            <torusGeometry args={[0.143, 0.011, 8, 28]} />
            <meshPhysicalMaterial {...GOLD} />
          </mesh>
          {[
            [0.012, 0.15, 0.164],
            [0.035, 0.25, 0.14],
            [0.09, 0.35, 0.094],
          ].map(([x, y, z], i) => (
            <mesh key={i} position={[x, y, z]}>
              <sphereGeometry args={[0.017, 10, 8]} />
              <meshPhysicalMaterial {...GOLD} />
            </mesh>
          ))}
          {/* snowflake brooch on the front of the hat */}
          <group position={[0.005, 0.13, 0.158]} rotation-x={-0.18}>
            <mesh rotation-x={Math.PI / 2}>
              <torusGeometry args={[0.033, 0.008, 8, 22]} />
              <meshPhysicalMaterial {...GOLD} />
            </mesh>
            {[0, Math.PI / 3, (2 * Math.PI) / 3].map((a, i) => (
              <mesh key={i} rotation-z={a}>
                <boxGeometry args={[0.012, 0.084, 0.012]} />
                <meshPhysicalMaterial {...GOLD} />
              </mesh>
            ))}
            <mesh position={[0, 0, 0.014]}>
              <sphereGeometry args={[0.018, 12, 10]} />
              <meshStandardMaterial color="#c8283a" roughness={0.25} metalness={0.25} />
            </mesh>
          </group>
          {/* fluffy white pompom at the curved tip */}
          <group position={[0.232, 0.535, -0.046]}>
            <mesh>
              <sphereGeometry args={[0.066, 16, 14]} />
              <meshPhysicalMaterial {...FUR} />
            </mesh>
            {[
              [0.05, 0.02, 0.01],
              [-0.045, 0.025, 0.015],
              [0.01, 0.05, -0.02],
              [-0.01, -0.045, 0.02],
              [0.02, 0.015, 0.055],
              [-0.025, 0.015, -0.045],
            ].map(([x, y, z], i) => (
              <mesh key={i} position={[x, y, z]}>
                <sphereGeometry args={[0.038, 12, 10]} />
                <meshPhysicalMaterial {...FUR} />
              </mesh>
            ))}
          </group>
        </group>
      </group>
    </group>
  );
}

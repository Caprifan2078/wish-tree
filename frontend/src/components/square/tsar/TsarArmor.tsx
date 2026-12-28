import { useEffect, useMemo } from 'react';
import { Limb } from '../characters/Limb';
import { extrudeRelief, roundedFrameShape } from '../characters/reliefGeometry';
import { getTsarChestTexture } from './chestTexture';
import { GOLD, LEATHER, RED, RED_DARK, STEEL, STEEL_DARK } from './materials';

export function TsarArmor() {
  // bevelled gold buckle frame on the belt over the tabard
  const buckleGeo = useMemo(
    () => extrudeRelief(roundedFrameShape(0.115, 0.1, 0.022, 0.07, 0.056, 0.014), 0.014, 0.0024),
    [],
  );
  useEffect(() => () => buckleGeo.dispose(), [buckleGeo]);

  const chestTex = useMemo(() => getTsarChestTexture(), []);

  return (
    <>
      {/* red royal mantle draped behind the shoulders */}
      <mesh position={[0, 1.05, -0.3]}>
        <boxGeometry args={[0.72, 0.85, 0.05]} />
        <meshStandardMaterial {...RED_DARK} />
      </mesh>

      {/* plate thighs (seated) */}
      {[-0.19, 0.19].map((x) => (
        <group key={x}>
          <Limb a={[x, 0.78, -0.04]} b={[x + (x > 0 ? 0.02 : -0.02), 0.75, 0.45]} r0={0.14} r1={0.12}>
            <meshPhysicalMaterial {...STEEL_DARK} />
          </Limb>
          <mesh position={[x + (x > 0 ? 0.02 : -0.02), 0.75, 0.44]}>
            <sphereGeometry args={[0.125, 16, 14]} />
            <meshPhysicalMaterial {...STEEL} />
          </mesh>
          <Limb a={[x + (x > 0 ? 0.02 : -0.02), 0.72, 0.45]} b={[x + (x > 0 ? 0.02 : -0.02), 0.3, 0.5]} r0={0.11} r1={0.092}>
            <meshPhysicalMaterial {...STEEL} />
          </Limb>
          <mesh position={[x + (x > 0 ? 0.02 : -0.02), 0.24, 0.56]}>
            <boxGeometry args={[0.18, 0.13, 0.32]} />
            <meshPhysicalMaterial {...STEEL_DARK} />
          </mesh>
          <mesh position={[x + (x > 0 ? 0.02 : -0.02), 0.78, 0.44]}>
            <sphereGeometry args={[0.14, 16, 12]} />
            <meshPhysicalMaterial color="#526074" roughness={0.42} metalness={0.75} />
          </mesh>
        </group>
      ))}
      {/* long red tattered surcoat skirt over the lap and down the shins */}
      <mesh position={[0, 0.86, 0.15]} rotation-x={0.04}>
        <boxGeometry args={[0.38, 0.07, 0.66]} />
        <meshStandardMaterial {...RED} />
      </mesh>
      <mesh position={[0, 0.56, 0.53]}>
        <boxGeometry args={[0.36, 0.72, 0.045]} />
        <meshStandardMaterial {...RED} />
      </mesh>
      <mesh position={[0.12, 0.55, 0.545]} rotation-z={0.05}>
        <boxGeometry args={[0.1, 0.72, 0.042]} />
        <meshStandardMaterial {...RED_DARK} />
      </mesh>
      {[-0.23, 0.23].map((x) => (
        <mesh key={x} position={[x, 0.54, 0.39]} rotation-y={x > 0 ? -0.32 : 0.32}>
          <boxGeometry args={[0.14, 0.68, 0.042]} />
          <meshStandardMaterial {...RED_DARK} />
        </mesh>
      ))}
      <mesh position={[0, 0.54, -0.33]}>
        <boxGeometry args={[0.38, 0.66, 0.04]} />
        <meshStandardMaterial {...RED_DARK} />
      </mesh>
      {[-0.14, -0.08, -0.025, 0.03, 0.085, 0.14].map((x, i) => (
        <mesh key={i} position={[x, 0.2 - (i % 2) * 0.02, 0.545]}>
          <boxGeometry args={[0.035, 0.14 + (i % 2) * 0.06, 0.03]} />
          <meshStandardMaterial color="#c99632" roughness={0.6} metalness={0.25} />
        </mesh>
      ))}
      {/* sword in a scabbard at the hip */}
      <group position={[-0.36, 0.98, 0.06]} rotation-z={-0.38} rotation-x={0.12}>
        <mesh position={[0, -0.32, 0]}>
          <boxGeometry args={[0.07, 0.68, 0.045]} />
          <meshStandardMaterial color="#3a2414" roughness={0.62} />
        </mesh>
        <mesh position={[0, -0.67, 0]}>
          <sphereGeometry args={[0.045, 12, 10]} />
          <meshPhysicalMaterial {...GOLD} />
        </mesh>
        <mesh position={[0, 0.03, 0]}>
          <boxGeometry args={[0.28, 0.048, 0.06]} />
          <meshPhysicalMaterial {...GOLD} />
        </mesh>
        <mesh position={[0, 0.13, 0]}>
          <cylinderGeometry args={[0.024, 0.028, 0.17, 10]} />
          <meshStandardMaterial {...LEATHER} />
        </mesh>
        <mesh position={[0, 0.24, 0]}>
          <sphereGeometry args={[0.048, 12, 10]} />
          <meshPhysicalMaterial {...GOLD} />
        </mesh>
      </group>

      {/* cuirass (kept behind the tabard face so it never pokes through the cloth) */}
      <mesh position={[0, 1.23, -0.07]}>
        <cylinderGeometry args={[0.24, 0.284, 0.58, 24]} />
        <meshPhysicalMaterial {...STEEL} />
      </mesh>
      <mesh position={[0, 1.42, -0.05]} scale={[1.12, 0.72, 0.86]}>
        <sphereGeometry args={[0.27, 22, 18]} />
        <meshPhysicalMaterial {...STEEL} />
      </mesh>
      <mesh position={[0, 1.53, -0.04]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.155, 0.04, 10, 28]} />
        <meshPhysicalMaterial {...STEEL_DARK} />
      </mesh>
      {/* leather belt over the tabard + bevelled gold buckle */}
      <mesh position={[0, 0.94, -0.04]}>
        <cylinderGeometry args={[0.305, 0.315, 0.1, 22]} />
        <meshStandardMaterial {...LEATHER} />
      </mesh>
      <mesh position={[0, 0.94, 0.263]}>
        <boxGeometry args={[0.36, 0.095, 0.024]} />
        <meshStandardMaterial {...LEATHER} />
      </mesh>
      <mesh geometry={buckleGeo} position={[0, 0.94, 0.278]}>
        <meshPhysicalMaterial {...GOLD} />
      </mesh>
      <mesh position={[0.012, 0.94, 0.299]} rotation-z={-0.06}>
        <boxGeometry args={[0.062, 0.012, 0.012]} />
        <meshPhysicalMaterial {...GOLD} />
      </mesh>
      {/* red tabard with gold trim, the golden crown and the silver cross at the collar */}
      <mesh position={[0, 1.22, 0.235]}>
        <boxGeometry args={[0.35, 0.64, 0.04]} />
        <meshStandardMaterial {...RED} />
      </mesh>
      {[-0.16, 0.16].map((x) => (
        <mesh key={x} position={[x, 1.22, 0.258]}>
          <boxGeometry args={[0.025, 0.64, 0.03]} />
          <meshPhysicalMaterial {...GOLD} />
        </mesh>
      ))}
      {/* painted tabard front (Chivalry 2 reference): embroidered double-headed eagle,
          white square-notch neckline trim, gilt crown over crossed sabres */}
      <mesh position={[0, 1.25, 0.2565]} renderOrder={1}>
        <planeGeometry args={[0.36, 0.6]} />
        <meshStandardMaterial
          map={chestTex}
          transparent
          depthWrite={false}
          roughness={0.86}
          metalness={0.06}
          emissive="#ffffff"
          emissiveIntensity={0.14}
          emissiveMap={chestTex}
        />
      </mesh>

      {/* pauldrons */}
      {[-0.36, 0.36].map((x) => (
        <group key={x}>
          <mesh position={[x, 1.48, -0.04]} scale={[1.18, 0.8, 1.08]}>
            <sphereGeometry args={[0.165, 20, 16]} />
            <meshPhysicalMaterial {...STEEL} />
          </mesh>
          <mesh position={[x * 1.12, 1.36, -0.04]} scale={[1.1, 0.5, 1.05]}>
            <sphereGeometry args={[0.16, 18, 14]} />
            <meshPhysicalMaterial {...STEEL_DARK} />
          </mesh>
          <mesh position={[x * 1.12, 1.31, -0.04]} rotation-x={Math.PI / 2}>
            <torusGeometry args={[0.115, 0.022, 8, 24]} />
            <meshPhysicalMaterial {...GOLD} />
          </mesh>
        </group>
      ))}

      {/* left arm resting on the armrest */}
      <Limb a={[-0.35, 1.44, -0.03]} b={[-0.44, 1.18, 0.1]} r0={0.095} r1={0.082}>
        <meshPhysicalMaterial {...STEEL_DARK} />
      </Limb>
      <mesh position={[-0.44, 1.18, 0.1]}>
        <sphereGeometry args={[0.095, 14, 12]} />
        <meshPhysicalMaterial {...STEEL} />
      </mesh>
      <Limb a={[-0.44, 1.18, 0.1]} b={[-0.56, 1.27, 0.34]} r0={0.088} r1={0.075}>
        <meshPhysicalMaterial {...STEEL} />
      </Limb>
      {/* articulated gauntlet resting on top of the armrest */}
      <group position={[-0.56, 1.29, 0.36]}>
        <mesh scale={[1, 0.72, 1.15]}>
          <sphereGeometry args={[0.084, 16, 12]} />
          <meshPhysicalMaterial color="#9aa6b6" roughness={0.34} metalness={0.78} />
        </mesh>
        {[-0.046, -0.015, 0.016, 0.046].map((dx, i) => (
          <mesh key={i} position={[dx * (i === 0 || i === 3 ? 0.86 : 1), -0.035, 0.085 - Math.abs(dx) * 0.25]} rotation-x={0.62}>
            <boxGeometry args={[0.026, 0.038, 0.105]} />
            <meshPhysicalMaterial color="#aab5c3" roughness={0.32} metalness={0.8} />
          </mesh>
        ))}
        <mesh position={[0.078, -0.01, 0.015]} rotation-z={-0.55}>
          <boxGeometry args={[0.03, 0.042, 0.1]} />
          <meshPhysicalMaterial color="#aab5c3" roughness={0.32} metalness={0.8} />
        </mesh>
        <mesh position={[0, 0.045, -0.025]} rotation-x={-0.25}>
          <boxGeometry args={[0.17, 0.026, 0.16]} />
          <meshPhysicalMaterial {...STEEL} />
        </mesh>
      </group>

      {/* right arm holding the poleaxe */}
      <Limb a={[0.35, 1.44, -0.03]} b={[0.44, 1.2, 0.1]} r0={0.095} r1={0.082}>
        <meshPhysicalMaterial {...STEEL_DARK} />
      </Limb>
      <mesh position={[0.44, 1.2, 0.1]}>
        <sphereGeometry args={[0.095, 14, 12]} />
        <meshPhysicalMaterial {...STEEL} />
      </mesh>
      <Limb a={[0.44, 1.2, 0.1]} b={[0.78, 1.14, 0.48]} r0={0.088} r1={0.075}>
        <meshPhysicalMaterial {...STEEL} />
      </Limb>
      {/* armed gauntlet gripping the spear shaft */}
      <group position={[0.805, 1.13, 0.54]}>
        <mesh scale={[1, 0.85, 1.05]}>
          <sphereGeometry args={[0.082, 16, 12]} />
          <meshPhysicalMaterial color="#9aa6b6" roughness={0.34} metalness={0.78} />
        </mesh>
        {[-0.042, -0.012, 0.018, 0.048].map((dx, i) => (
          <mesh key={i} position={[dx, 0, 0.062]} rotation-y={0.35}>
            <boxGeometry args={[0.026, 0.062, 0.088]} />
            <meshPhysicalMaterial color="#aab5c3" roughness={0.32} metalness={0.8} />
          </mesh>
        ))}
        <mesh position={[-0.058, 0.015, 0.01]} rotation-z={0.55}>
          <boxGeometry args={[0.03, 0.042, 0.092]} />
          <meshPhysicalMaterial color="#aab5c3" roughness={0.32} metalness={0.8} />
        </mesh>
      </group>
      {/* long red-pronged partisan spear planted beside the throne (like the reference) */}
      <group position={[0.84, 0, 0.54]} rotation-z={0.04}>
        <mesh position={[0, 1.34, 0]}>
          <cylinderGeometry args={[0.028, 0.036, 2.68, 12]} />
          <meshStandardMaterial color="#9a6a42" roughness={0.68} />
        </mesh>
        {[0.62, 0.9, 1.94, 2.45].map((y, i) => (
          <mesh key={y} position={[0, y, 0]}>
            <cylinderGeometry args={[0.044, 0.044, 0.075, 14]} />
            <meshPhysicalMaterial {...(i === 3 ? GOLD : STEEL_DARK)} />
          </mesh>
        ))}
        <mesh position={[0, 1.16, 0]}>
          <cylinderGeometry args={[0.036, 0.036, 0.22, 12]} />
          <meshStandardMaterial color="#7e1a22" roughness={0.72} />
        </mesh>
        <mesh position={[0, 0.04, 0]}>
          <coneGeometry args={[0.045, 0.18, 8]} />
          <meshPhysicalMaterial color="#8f242b" metalness={0.55} roughness={0.36} />
        </mesh>
        {/* ornate red-pronged head */}
        <mesh position={[0, 2.78, 0]}>
          <coneGeometry args={[0.055, 0.62, 8]} />
          <meshPhysicalMaterial color="#93242c" metalness={0.6} roughness={0.34} />
        </mesh>
        <mesh position={[0, 2.48, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.09, 0.022, 8, 20]} />
          <meshPhysicalMaterial {...GOLD} />
        </mesh>
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.095, 2.5, 0]} rotation-z={side * -0.52}>
            <mesh scale={[0.55, 1.0, 0.3]}>
              <octahedronGeometry args={[0.24, 0]} />
              <meshPhysicalMaterial color="#8f232b" metalness={0.58} roughness={0.35} />
            </mesh>
            <mesh position={[side * 0.035, 0.05, 0]} rotation-z={side * 0.35}>
              <coneGeometry args={[0.035, 0.22, 6]} />
              <meshPhysicalMaterial color="#a52c34" metalness={0.55} roughness={0.35} />
            </mesh>
          </group>
        ))}
        <mesh position={[0.035, 2.4, 0.03]}>
          <boxGeometry args={[0.06, 0.24, 0.025]} />
          <meshStandardMaterial {...RED} />
        </mesh>
      </group>

    </>
  );
}

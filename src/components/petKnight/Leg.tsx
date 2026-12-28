import * as THREE from 'three';
import { seg, type V3 } from './geometry';
import { BRASS, LEATHER_RED, PLATE, PLATE_BRIGHT, PLATE_DARK, RED_PLATE } from './materials';
import { getSteelWear } from './textures';

export function Leg({ side, bump }: { side: 1 | -1; bump: THREE.Texture }) {
  const fz = side > 0 ? 0.05 : -0.045;
  const hip: V3 = [side * 0.135, 0.97, 0];
  const knee: V3 = [side * 0.155, 0.545, fz * 0.45];
  const ankle: V3 = [side * 0.16, 0.115, fz];
  const cuisse = seg([hip[0], hip[1], hip[2]], [knee[0], knee[1] + 0.065, knee[2]]);
  const greave = seg([knee[0], knee[1] - 0.055, knee[2]], [ankle[0], ankle[1] + 0.02, ankle[2]]);
  const zAt = (y: number) => ankle[2] + ((knee[2] - ankle[2]) * (y - ankle[1])) / (knee[1] - ankle[1]);
  const redZ = zAt(0.385) + 0.003;
  const shinY = 0.215;
  const shinZ = zAt(shinY) + 0.061;
  return (
    <group>
      {/* cuisse */}
      <mesh position={cuisse.pos} rotation={cuisse.rot} castShadow>
        <cylinderGeometry args={[0.074, 0.104, cuisse.len + 0.05, 22]} />
        <meshPhysicalMaterial {...PLATE} map={getSteelWear()} bumpMap={bump} bumpScale={0.12} />
      </mesh>
      {/* knee cop (poleyn) with side wing and lames */}
      <group position={knee}>
        <mesh scale={[1, 0.98, 1.02]}>
          <sphereGeometry args={[0.086, 22, 18]} />
          <meshPhysicalMaterial {...PLATE} map={getSteelWear()} bumpMap={bump} bumpScale={0.12} />
        </mesh>
        <mesh position={[0, 0.062, 0]} scale={[0.96, 0.5, 0.96]}>
          <sphereGeometry args={[0.084, 20, 14]} />
          <meshPhysicalMaterial {...PLATE_DARK} map={getSteelWear()} />
        </mesh>
        <mesh position={[0, -0.066, 0]} scale={[0.92, 0.46, 0.94]}>
          <sphereGeometry args={[0.08, 20, 14]} />
          <meshPhysicalMaterial {...PLATE_DARK} map={getSteelWear()} />
        </mesh>
        <mesh position={[side * 0.066, 0.0, -0.012]} scale={[0.3, 1.0, 0.92]}>
          <sphereGeometry args={[0.074, 18, 14]} />
          <meshPhysicalMaterial {...PLATE} map={getSteelWear()} />
        </mesh>
        <mesh position={[side * 0.09, 0.0, -0.012]}>
          <sphereGeometry args={[0.01, 12, 10]} />
          <meshPhysicalMaterial {...BRASS} />
        </mesh>
        <mesh position={[0, 0.012, 0.082]}>
          <sphereGeometry args={[0.0075, 10, 8]} />
          <meshPhysicalMaterial {...BRASS} />
        </mesh>
      </group>
      {/* greave */}
      <mesh position={greave.pos} rotation={greave.rot} castShadow>
        <cylinderGeometry args={[0.084, 0.056, greave.len + 0.02, 22]} />
        <meshPhysicalMaterial {...PLATE} map={getSteelWear()} bumpMap={bump} bumpScale={0.12} />
      </mesh>
      {/* red painted upper greave with raised dark bands */}
      <mesh position={[knee[0], 0.385, redZ]} castShadow>
        <cylinderGeometry args={[0.092, 0.082, 0.185, 22]} />
        <meshPhysicalMaterial {...RED_PLATE} map={getSteelWear()} bumpMap={bump} bumpScale={0.12} />
      </mesh>
      {[
        [0.445, 0.092],
        [0.385, 0.089],
        [0.325, 0.086],
      ].map(([y, r]) => (
        <mesh key={y} position={[knee[0], y, zAt(y) + 0.003]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[r, 0.0055, 8, 26]} />
          <meshPhysicalMaterial {...PLATE_DARK} map={getSteelWear()} />
        </mesh>
      ))}
      {/* subtle shin ridge on the lower steel greave */}
      <mesh position={[knee[0], shinY, shinZ]} rotation-x={-0.06}>
        <boxGeometry args={[0.013, 0.12, 0.012]} />
        <meshPhysicalMaterial {...PLATE_DARK} map={getSteelWear()} />
      </mesh>
      {/* ankle cuff */}
      <mesh position={[ankle[0], 0.135, ankle[2]]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.06, 0.01, 10, 24]} />
        <meshPhysicalMaterial {...PLATE_DARK} map={getSteelWear()} />
      </mesh>
      {/* sabaton */}
      <group position={[ankle[0], 0, ankle[2]]} rotation-y={side * 0.12}>
        {/* ankle ball under the greave */}
        <mesh position={[0, 0.095, 0]}>
          <sphereGeometry args={[0.052, 16, 12]} />
          <meshPhysicalMaterial {...PLATE_DARK} map={getSteelWear()} />
        </mesh>
        {/* thin dark sole under the whole foot */}
        <mesh position={[0, 0.01, 0.048]}>
          <boxGeometry args={[0.086, 0.016, 0.262]} />
          <meshStandardMaterial color="#1c1611" roughness={0.72} metalness={0.15} />
        </mesh>
        {/* heel */}
        <mesh position={[0, 0.07, -0.058]} scale={[1, 0.82, 1.0]}>
          <sphereGeometry args={[0.058, 18, 12]} />
          <meshPhysicalMaterial {...PLATE} map={getSteelWear()} />
        </mesh>
        {/* instep */}
        <mesh position={[0, 0.085, 0.02]} scale={[0.98, 0.62, 1.35]}>
          <sphereGeometry args={[0.06, 20, 12]} />
          <meshPhysicalMaterial {...PLATE} map={getSteelWear()} />
        </mesh>
        {/* pointed toe cap */}
        <mesh position={[0, 0.055, 0.115]} scale={[0.9, 0.5, 1.6]}>
          <sphereGeometry args={[0.056, 20, 12]} />
          <meshPhysicalMaterial {...PLATE_BRIGHT} map={getSteelWear()} />
        </mesh>
        <mesh position={[0, 0.046, 0.195]} scale={[0.5, 0.4, 0.85]}>
          <sphereGeometry args={[0.03, 14, 10]} />
          <meshPhysicalMaterial {...PLATE_BRIGHT} map={getSteelWear()} />
        </mesh>
        {/* articulated lames across the instep */}
        {[
          [0.055, 0.105],
          [0.09, 0.094],
        ].map(([z, y]) => (
          <mesh key={z} position={[0, y, z]} rotation-x={-0.28}>
            <boxGeometry args={[0.1, 0.012, 0.018]} />
            <meshPhysicalMaterial {...PLATE_BRIGHT} map={getSteelWear()} />
          </mesh>
        ))}
        {/* red leather strap with a small brass buckle across the instep */}
        <mesh position={[0, 0.116, 0.066]} rotation-x={-0.3}>
          <boxGeometry args={[0.104, 0.018, 0.028]} />
          <meshStandardMaterial {...LEATHER_RED} />
        </mesh>
        <mesh position={[0.052, 0.122, 0.066]} rotation-x={-0.3}>
          <boxGeometry args={[0.016, 0.02, 0.014]} />
          <meshPhysicalMaterial {...BRASS} />
        </mesh>
      </group>
    </group>
  );
}

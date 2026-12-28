import * as THREE from 'three';
import { lerp3, seg, type V3 } from './geometry';
import { ARMING_RED, BRASS, PLATE, PLATE_BRIGHT, PLATE_DARK } from './materials';
import { getSteelBump, getSteelWear } from './textures';

export function Arm({
  side,
  shoulder,
  elbow,
  wrist,
  hand,
  holdsSpear,
  bump,
}: {
  side: 1 | -1;
  shoulder: V3;
  elbow: V3;
  wrist: V3;
  hand: V3;
  holdsSpear: boolean;
  bump: THREE.Texture;
}) {
  const sleeve = seg(shoulder, lerp3(shoulder, elbow, 0.56));
  const rere = seg(lerp3(shoulder, elbow, 0.5), elbow);
  const fore = seg(elbow, wrist);
  const cuff = seg(
    [
      wrist[0] - (hand[0] - elbow[0]) * 0.16,
      wrist[1] - (hand[1] - elbow[1]) * 0.16,
      wrist[2] - (hand[2] - elbow[2]) * 0.16,
    ],
    hand,
  );
  const wingOffset: V3 = [side * 0.075, 0.02, -0.045];
  return (
    <group>
      {/* red arming sleeve showing under the pauldron */}
      <mesh position={sleeve.pos} rotation={sleeve.rot} castShadow>
        <cylinderGeometry args={[0.072, 0.08, sleeve.len + 0.02, 16]} />
        <meshStandardMaterial {...ARMING_RED} />
      </mesh>
      {/* rerebrace */}
      <mesh position={rere.pos} rotation={rere.rot} castShadow>
        <cylinderGeometry args={[0.068, 0.084, rere.len + 0.05, 18]} />
        <meshPhysicalMaterial {...PLATE} map={getSteelWear()} bumpMap={bump} bumpScale={0.22} />
      </mesh>
      {/* couter (elbow cop) with fan wing */}
      <mesh position={elbow} scale={[0.95, 0.95, 0.95]}>
        <sphereGeometry args={[0.084, 20, 16]} />
        <meshPhysicalMaterial {...PLATE} map={getSteelWear()} bumpMap={bump} bumpScale={0.16} />
      </mesh>
      <mesh position={[elbow[0] + wingOffset[0], elbow[1] + wingOffset[1], elbow[2] + wingOffset[2]]} scale={[0.36, 1.0, 0.8]}>
        <sphereGeometry args={[0.068, 18, 14]} />
        <meshPhysicalMaterial {...PLATE} map={getSteelWear()} />
      </mesh>
      <mesh position={[elbow[0] + wingOffset[0] * 1.3, elbow[1] + wingOffset[1], elbow[2] + wingOffset[2] * 1.24]}>
        <sphereGeometry args={[0.011, 10, 8]} />
        <meshPhysicalMaterial {...PLATE_BRIGHT} map={getSteelWear()} />
      </mesh>
      {/* vambrace */}
      <mesh position={fore.pos} rotation={fore.rot} castShadow>
        <cylinderGeometry args={[0.058, 0.069, fore.len + 0.02, 18]} />
        <meshPhysicalMaterial {...PLATE} map={getSteelWear()} bumpMap={bump} bumpScale={0.2} />
      </mesh>
      {/* flared gauntlet cuff */}
      <mesh position={cuff.pos} rotation={cuff.rot}>
        <cylinderGeometry args={[0.092, 0.066, cuff.len, 18]} />
        <meshPhysicalMaterial {...PLATE_BRIGHT} map={getSteelWear()} bumpMap={bump} bumpScale={0.15} />
      </mesh>
      {/* back of hand */}
      <mesh position={[hand[0], hand[1] + 0.022, hand[2] - 0.012]} scale={[1.05, 0.8, 1.1]}>
        <sphereGeometry args={[0.06, 18, 14]} />
        <meshPhysicalMaterial {...PLATE_BRIGHT} map={getSteelWear()} />
      </mesh>
      {holdsSpear ? (
        <>
          {/* fingers curled around the front of the vertical shaft */}
          {[-0.05, -0.018, 0.014, 0.046].map((dy, i) => (
            <group key={i} position={[hand[0], hand[1] + dy, hand[2]]} rotation={[Math.PI / 2, 0, 0]}>
              <mesh rotation-z={-Math.PI * 0.1}>
                <torusGeometry args={[0.044, 0.0145, 8, 18, Math.PI * 1.2]} />
                <meshPhysicalMaterial {...PLATE} map={getSteelWear()} />
              </mesh>
            </group>
          ))}
          {/* thumb wrapping from the front */}
          <mesh position={[hand[0] - 0.045, hand[1] + 0.055, hand[2] + 0.035]} rotation={[0.5, 0.4, 0.7]}>
            <capsuleGeometry args={[0.021, 0.05, 4, 10]} />
            <meshPhysicalMaterial {...PLATE} map={getSteelWear()} />
          </mesh>
        </>
      ) : (
        <>
          {/* closed fist holding the leash */}
          {[-0.048, -0.016, 0.016, 0.048].map((dy, i) => (
            <mesh key={i} position={[hand[0] - 0.012, hand[1] - 0.04 + dy * 0.55, hand[2] + 0.038]} rotation={[0, 0, Math.PI / 2]}>
              <capsuleGeometry args={[0.017, 0.052, 4, 10]} />
              <meshPhysicalMaterial {...PLATE} map={getSteelWear()} />
            </mesh>
          ))}
          <mesh position={[hand[0] + 0.03, hand[1] + 0.03, hand[2] + 0.02]} rotation={[0.9, 0, 0.5]}>
            <capsuleGeometry args={[0.021, 0.05, 4, 10]} />
            <meshPhysicalMaterial {...PLATE} map={getSteelWear()} />
          </mesh>
        </>
      )}
    </group>
  );
}

export function Pauldron({ side }: { side: 1 | -1 }) {
  return (
    <group position={[side * 0.328, 1.452, 0]} rotation-z={side * -0.09}>
      {/* main dome */}
      <mesh scale={[1, 0.88, 1.02]} castShadow>
        <sphereGeometry args={[0.146, 28, 20]} />
        <meshPhysicalMaterial {...PLATE} map={getSteelWear()} bumpMap={getSteelBump()} bumpScale={0.14} />
      </mesh>
      {/* raised shoulder crest */}
      <mesh position={[-side * 0.026, 0.072, 0]} scale={[1.05, 0.5, 1.0]}>
        <sphereGeometry args={[0.102, 22, 16]} />
        <meshPhysicalMaterial {...PLATE_BRIGHT} map={getSteelWear()} bumpMap={getSteelBump()} bumpScale={0.12} />
      </mesh>
      {/* upper lame */}
      <mesh position={[side * 0.03, -0.068, 0]} scale={[0.98, 0.44, 1.04]}>
        <sphereGeometry args={[0.132, 24, 16]} />
        <meshPhysicalMaterial {...PLATE} map={getSteelWear()} bumpMap={getSteelBump()} bumpScale={0.14} />
      </mesh>
      {/* lower lame */}
      <mesh position={[side * 0.05, -0.12, 0]} scale={[0.92, 0.38, 0.98]}>
        <sphereGeometry args={[0.122, 24, 16]} />
        <meshPhysicalMaterial {...PLATE_DARK} map={getSteelWear()} bumpMap={getSteelBump()} bumpScale={0.14} />
      </mesh>
      {/* rolled steel rim instead of gilt trim */}
      <mesh position={[side * 0.036, -0.1, 0]} rotation-x={Math.PI / 2} scale={[1, 1.05, 1]}>
        <torusGeometry args={[0.126, 0.0075, 10, 36]} />
        <meshPhysicalMaterial {...PLATE_BRIGHT} map={getSteelWear()} />
      </mesh>
      {/* haute-piece guarding the neck */}
      <mesh position={[-side * 0.1, 0.064, 0]} rotation-z={side * 0.3}>
        <boxGeometry args={[0.022, 0.1, 0.15]} />
        <meshPhysicalMaterial {...PLATE_DARK} map={getSteelWear()} bumpMap={getSteelBump()} bumpScale={0.12} />
      </mesh>
      {/* brass rivet at the shoulder crest */}
      <mesh position={[-side * 0.02, 0.132, 0]}>
        <sphereGeometry args={[0.011, 12, 10]} />
        <meshPhysicalMaterial {...BRASS} />
      </mesh>
    </group>
  );
}

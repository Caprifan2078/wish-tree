import { useMemo } from 'react';
import * as THREE from 'three';
import { NCyl } from '../furniture/Cylinder';
import { NMug } from '../furniture/Drinkware';
import { createPatronGeometry, PATRON_SKINS, type PatronGeometry, type PatronSkin } from './patronGeometry';

function NPatronHead({
  headY,
  skin,
  geometry,
  materials,
}: {
  headY: number;
  skin: PatronSkin;
  geometry: PatronGeometry;
  materials: ReturnType<typeof createPatronMaterials>;
}) {
  const { plate, trim, leather, face, eyes, beard, cloth } = materials;

  return (
    <group position={[0, headY, 0]}>
      <mesh position={[0, -0.13, 0]} geometry={geometry.neck} material={leather} />
      {skin.helm === 'great' ? (
        <>
          <mesh position={[0, 0.102, 0]} geometry={geometry.greatBrow} material={[plate, plate, leather]} />
          <mesh position={[0, 0.1665, 0]} geometry={geometry.greatCrown} material={plate} />
          <mesh position={[0, -0.0405, 0]} geometry={geometry.greatChin} material={[plate, leather, plate]} />
          <mesh position={[0, 0.041, 0]} geometry={geometry.greatSlitSides} material={plate} />
          <mesh position={[0, 0.041, 0]} geometry={geometry.greatLining} material={leather} />
          <mesh position={[0, 0.018, 0.149]} scale={[0.022, 0.17, 0.016]} geometry={geometry.box} material={trim} />
          {[-1, 1].map((side) => (
            <mesh
              key={side}
              position={[side * 0.066, -0.025, 0.133]}
              scale={0.01}
              geometry={geometry.round}
              material={trim}
            />
          ))}
        </>
      ) : (
        <>
          <mesh scale={[0.111, 0.119, 0.117]} geometry={geometry.round} material={face} />
          <mesh position={[0, -0.018, 0.107]} scale={[0.023, 0.027, 0.024]} geometry={geometry.round} material={face} />
          {[-1, 1].map((side) => (
            <mesh
              key={side}
              position={[side * 0.043, 0.013, 0.107]}
              scale={[0.012, 0.01, 0.008]}
              geometry={geometry.round}
              material={eyes}
            />
          ))}
          {beard ? (
            <mesh position={[0, -0.077, 0.058]} scale={[0.082, 0.058, 0.059]} geometry={geometry.round} material={beard} />
          ) : (
            <mesh position={[0, -0.062, 0.099]} scale={[0.027, 0.006, 0.006]} geometry={geometry.round} material={leather} />
          )}
          {skin.helm === 'bascinet' ? (
            <>
              <mesh geometry={geometry.bascinet} material={plate} />
              {[-1, 1].map((side) => (
                <mesh
                  key={side}
                  position={[side * 0.128, 0.028, 0.055]}
                  scale={0.012}
                  geometry={geometry.round}
                  material={trim}
                />
              ))}
            </>
          ) : (
            <group position={[0, 0.06, 0]} rotation-x={-0.1}>
              <mesh scale={[1, 0.81, 1]} geometry={geometry.kettleDome} material={plate} />
              <mesh geometry={geometry.kettleBrim} material={trim} />
            </group>
          )}
        </>
      )}
      {skin.plume && (
        <mesh position={[0, skin.helm === 'bascinet' ? 0.176 : 0.161, -0.03]} geometry={geometry.plume} material={cloth} />
      )}
    </group>
  );
}

function createPatronMaterials(skin: PatronSkin) {
  return {
    plate: new THREE.MeshStandardMaterial({ color: skin.plate, metalness: 0.71, roughness: 0.38, side: THREE.DoubleSide }),
    trim: new THREE.MeshStandardMaterial({ color: skin.trim, metalness: 0.58, roughness: 0.47, side: THREE.DoubleSide }),
    cloth: new THREE.MeshStandardMaterial({ color: skin.cloth, roughness: 0.82 }),
    leather: new THREE.MeshStandardMaterial({ color: '#32271f', roughness: 0.88 }),
    face: new THREE.MeshStandardMaterial({ color: skin.skin, roughness: 0.78 }),
    eyes: new THREE.MeshBasicMaterial({ color: '#1e1510' }),
    beard: skin.beard ? new THREE.MeshStandardMaterial({ color: skin.beard, roughness: 0.94 }) : null,
  };
}

function NPatron({
  x,
  z,
  rotY = 0,
  seatY = 0.47,
  handY = 0.9,
  handZ = 0.46,
  mug = false,
  skin,
  geometry,
}: {
  x: number;
  z: number;
  rotY?: number;
  seatY?: number;
  handY?: number;
  handZ?: number;
  mug?: boolean;
  skin: PatronSkin;
  geometry: PatronGeometry;
}) {
  const shoulderY = seatY + 0.53;
  const hipY = seatY + 0.06;
  const materials = useMemo(() => createPatronMaterials(skin), [skin]);
  const { plate, trim, cloth, leather } = materials;

  return (
    <group position={[x, 0, z]} rotation-y={rotY}>
      {[-1, 1].map((side) => (
        <group key={side}>
          <NCyl a={[side * 0.105, hipY, 0.04]} b={[side * 0.12, seatY + 0.05, 0.37]} r={0.085} color={skin.cloth} rough={0.85} />
          <NCyl a={[side * 0.12, seatY + 0.05, 0.37]} b={[side * 0.12, 0.06, 0.4]} r={0.066} color="#2a231d" rough={0.85} />
          <mesh position={[side * 0.12, 0.045, 0.47]} scale={[0.06, 0.042, 0.108]} geometry={geometry.round} material={leather} />
        </group>
      ))}
      <group position={[0, shoulderY, 0]}>
        <mesh geometry={geometry.cuirass} material={plate} />
        <mesh geometry={geometry.badgeRim} material={trim} />
        <mesh geometry={geometry.badgeField} material={cloth} />
      </group>
      <mesh position={[0, hipY + 0.08, 0]}>
        <cylinderGeometry args={[0.185, 0.185, 0.034, 16, 1, true]} />
        <meshStandardMaterial color="#302015" roughness={0.72} side={THREE.DoubleSide} />
      </mesh>

      <NPatronHead headY={shoulderY + 0.2} skin={skin} geometry={geometry} materials={materials} />

      {[-1, 1].map((side) => {
        const shoulder: [number, number, number] = [side * 0.21, shoulderY - 0.04, 0.02];
        const elbow: [number, number, number] = [side * 0.27, seatY + 0.33, 0.16];
        const hand: [number, number, number] = [side * 0.14, handY, handZ];
        return (
          <group key={side}>
            <NCyl a={shoulder} b={elbow} r={0.072} r2={0.06} color={skin.plate} rough={plate.roughness} metal={plate.metalness} />
            <NCyl a={elbow} b={hand} r={0.058} r2={0.05} color={skin.plate} rough={plate.roughness} metal={plate.metalness} />
            <group position={[side * 0.209, shoulderY - 0.065, 0.026]} rotation-z={side * -0.22} scale={[0.109, 0.109, 0.092]}>
              <mesh geometry={geometry.pauldron} material={plate} />
              <mesh geometry={geometry.pauldronRim} material={trim} />
              <mesh geometry={geometry.pauldronLining} material={cloth} />
            </group>
            <mesh position={[hand[0] + side * 0.015, handY + 0.015, handZ + 0.03]} scale={0.048} geometry={geometry.round} material={leather} />
          </group>
        );
      })}
      {mug && <NMug x={0.14} y={handY - 0.06} z={handZ + 0.14} rotY={0.4} />}
    </group>
  );
}

export function NPatrons() {
  const geometry = useMemo(createPatronGeometry, []);
  return (
    <>
      <NPatron x={0.4} z={1.62} rotY={Math.PI} mug skin={PATRON_SKINS.crimson} geometry={geometry} />
      <NPatron x={-0.7} z={0.18} mug skin={PATRON_SKINS.cobalt} geometry={geometry} />
      <NPatron x={5.15} z={2.7} rotY={Math.PI} skin={PATRON_SKINS.ivory} geometry={geometry} />
      <NPatron x={3.65} z={1.3} mug skin={PATRON_SKINS.forest} geometry={geometry} />
      <NPatron x={6.42} z={2.25} rotY={Math.PI / 2} mug handZ={0.5} skin={PATRON_SKINS.copper} geometry={geometry} />
      <NPatron x={-6.35} z={2.42} rotY={-Math.PI / 2} handZ={0.5} skin={PATRON_SKINS.violet} geometry={geometry} />
      <NPatron x={5.85} z={-3.98} rotY={Math.PI} seatY={0.78} handY={1.27} handZ={0.6} skin={PATRON_SKINS.teal} geometry={geometry} />
    </>
  );
}

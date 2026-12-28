import { useFrame } from '@react-three/fiber';
import { Suspense, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Arm, Pauldron } from './petKnight/Arm';
import { chestLift, CrabPet } from './petKnight/CrabPet';
import { makeFeatherGeometry } from './petKnight/feather';
import { latheGeo, type V3 } from './petKnight/geometry';
import { Head } from './petKnight/Head';
import { Leg } from './petKnight/Leg';
import { BRASS, LEATHER_RED, PLATE, PLATE_BRIGHT, RED_PLATE } from './petKnight/materials';
import { Spear } from './petKnight/Spear';
import {
  getBackTabardTexture,
  getKnightMail,
  getSteelBump,
  getSteelWear,
  getTabardTexture,
  getTassetTexture,
} from './petKnight/textures';
import StaticMerge from './StaticMerge';

export default function PetKnight({
  position = [7.2, 0.03, -3.5],
  rotationY = -0.42,
  scale = 1.16,
}: {
  position?: V3;
  rotationY?: number;
  scale?: number;
}) {
  const bump = useMemo(getSteelBump, []);
  const tabard = useMemo(getTabardTexture, []);
  const tasset = useMemo(getTassetTexture, []);
  const backTabard = useMemo(getBackTabardTexture, []);
  const mail = useMemo(getKnightMail, []);
  const featherGeo = useMemo(makeFeatherGeometry, []);

  useEffect(() => () => featherGeo.dispose(), [featherGeo]);

  // gentle idle: breathing chest
  const chest = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (chest.current) chest.current.position.y = chestLift(t);
  });

  /* arm landmarks */
  const shoulderL: V3 = [0.335, 1.43, 0.0];
  const elbowL: V3 = [0.475, 1.17, 0.045];
  const wristL: V3 = [0.458, 1.14, 0.285];
  const handL: V3 = [0.45, 1.14, 0.35];
  const shoulderR: V3 = [-0.335, 1.43, 0.0];
  const elbowR: V3 = [-0.45, 1.16, 0.06];
  const wristR: V3 = [-0.345, 1.03, 0.285];
  const handR: V3 = [-0.33, 1.0, 0.35];

  const geos = useMemo(() => {
    const cuirass = latheGeo(
      [
        [0.205, 0.99],
        [0.222, 1.03],
        [0.238, 1.09],
        [0.25, 1.16],
        [0.262, 1.24],
        [0.27, 1.32],
        [0.272, 1.38],
        [0.262, 1.43],
        [0.238, 1.47],
        [0.2, 1.5],
        [0.155, 1.52],
      ],
      44,
    );
    const plackart = latheGeo(
      [
        [0.213, 0.998],
        [0.228, 1.035],
        [0.243, 1.09],
        [0.252, 1.145],
        [0.256, 1.2],
      ],
      44,
    );
    const tabardFront = latheGeo(
      [
        [0.222, 0.99],
        [0.238, 1.03],
        [0.253, 1.09],
        [0.265, 1.16],
        [0.277, 1.24],
        [0.285, 1.32],
        [0.287, 1.38],
        [0.277, 1.43],
        [0.253, 1.47],
        [0.217, 1.5],
      ],
      36,
      -0.96,
      1.92,
    );
    const tassetPts: Array<[number, number]> = [
      [0.33, 0.62],
      [0.318, 0.7],
      [0.304, 0.8],
      [0.29, 0.9],
      [0.272, 0.975],
      [0.262, 1.0],
    ];
    const tassetL = latheGeo(tassetPts, 10, 0.34, 0.68);
    const tassetR = latheGeo(tassetPts, 10, -1.02, 0.68);
    const backCloth = latheGeo(
      [
        [0.328, 0.6],
        [0.314, 0.7],
        [0.296, 0.82],
        [0.276, 0.94],
        [0.26, 1.0],
        [0.25, 1.03],
      ],
      18,
      Math.PI - 0.78,
      1.56,
    );
    const gorget = latheGeo(
      [
        [0.118, 1.49],
        [0.137, 1.53],
        [0.132, 1.585],
        [0.116, 1.64],
      ],
      30,
    );
    return { cuirass, plackart, tabardFront, tassetL, tassetR, backCloth, gorget };
  }, []);
  useEffect(
    () => () => {
      geos.cuirass.dispose();
      geos.plackart.dispose();
      geos.tabardFront.dispose();
      geos.tassetL.dispose();
      geos.tassetR.dispose();
      geos.backCloth.dispose();
      geos.gorget.dispose();
    },
    [geos],
  );

  const fauldLames = [
    { y: 1.016, rt: 0.226, rb: 0.246, h: 0.062 },
    { y: 0.964, rt: 0.24, rb: 0.262, h: 0.064 },
    { y: 0.91, rt: 0.254, rb: 0.278, h: 0.068 },
  ];
  const rivetAngles = [-0.95, -0.62, -0.3, 0.0, 0.3, 0.62, 0.95];

  return (
    <group position={position} rotation-y={rotationY} scale={scale}>
      <StaticMerge>
      <Leg side={1} bump={bump} />
      <Leg side={-1} bump={bump} />

      {/* hips: hanging chainmail skirt, red cloth tail, red fauld lames */}
      <mesh position={[0, 0.8, 0]} scale={[1, 1, 0.85]}>
        <cylinderGeometry args={[0.236, 0.3, 0.4, 32, 1, true]} />
        <meshStandardMaterial map={mail} color="#b3a696" roughness={0.62} metalness={0.55} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={geos.backCloth} scale={[1, 1, 0.86]} castShadow>
        <meshStandardMaterial map={backTabard} side={THREE.DoubleSide} roughness={0.9} metalness={0.02} />
      </mesh>
      {fauldLames.map((l, i) => (
        <group key={i}>
          <mesh position={[0, l.y, 0]} scale={[1, 1, 0.84]} castShadow>
            <cylinderGeometry args={[l.rt, l.rb, l.h, 34, 1, true]} />
            <meshPhysicalMaterial {...RED_PLATE} map={getSteelWear()} bumpMap={bump} bumpScale={0.24} side={THREE.DoubleSide} />
          </mesh>
          {rivetAngles.map((a) => (
            <mesh key={a} position={[Math.sin(a) * (l.rb + 0.002), l.y - l.h * 0.18, Math.cos(a) * (l.rb + 0.002) * 0.84]}>
              <sphereGeometry args={[0.009, 8, 6]} />
              <meshPhysicalMaterial {...BRASS} />
            </mesh>
          ))}
        </group>
      ))}
      {/* tassets: red panels with the gold saltire hanging over the thighs */}
      <mesh geometry={geos.tassetL} scale={[1, 1, 0.86]} castShadow>
        <meshStandardMaterial map={tasset} side={THREE.DoubleSide} roughness={0.88} metalness={0.02} />
      </mesh>
      <mesh geometry={geos.tassetR} scale={[1, 1, 0.86]} castShadow>
        <meshStandardMaterial map={tasset} side={THREE.DoubleSide} roughness={0.88} metalness={0.02} />
      </mesh>
      {/* broad red leather belt with a plain brass buckle */}
      <mesh position={[0, 1.046, 0]} scale={[1, 1, 0.84]}>
        <cylinderGeometry args={[0.244, 0.247, 0.066, 34]} />
        <meshStandardMaterial {...LEATHER_RED} />
      </mesh>
      {[0.0305, -0.0305].map((dy) => (
        <mesh key={`b${dy}`} position={[0, 1.046 + dy, 0.212]}>
          <boxGeometry args={[0.082, 0.011, 0.014]} />
          <meshPhysicalMaterial {...BRASS} />
        </mesh>
      ))}
      {[0.0355, -0.0355].map((dx) => (
        <mesh key={`s${dx}`} position={[dx, 1.046, 0.212]}>
          <boxGeometry args={[0.011, 0.05, 0.014]} />
          <meshPhysicalMaterial {...BRASS} />
        </mesh>
      ))}
      <mesh position={[0.006, 1.046, 0.219]}>
        <boxGeometry args={[0.044, 0.008, 0.009]} />
        <meshPhysicalMaterial {...BRASS} />
      </mesh>
      <mesh position={[0.085, 1.0, 0.195]} rotation-z={0.16}>
        <boxGeometry args={[0.034, 0.105, 0.012]} />
        <meshStandardMaterial {...LEATHER_RED} />
      </mesh>

      <group ref={chest} userData={{ noMerge: true }}>
        <StaticMerge>
        {/* cuirass */}
        <mesh geometry={geos.cuirass} scale={[1, 1, 0.74]} castShadow>
          <meshPhysicalMaterial {...PLATE} map={getSteelWear()} bumpMap={bump} bumpScale={0.25} />
        </mesh>
        {/* plackart (overlapping lower plate) */}
        <mesh geometry={geos.plackart} scale={[1, 1, 0.765]} castShadow>
          <meshPhysicalMaterial {...PLATE_BRIGHT} map={getSteelWear()} bumpMap={bump} bumpScale={0.2} />
        </mesh>
        {/* heraldic tabard front over the breastplate */}
        <mesh geometry={geos.tabardFront} scale={[1, 1, 0.755]} castShadow>
          <meshStandardMaterial map={tabard} side={THREE.DoubleSide} roughness={0.88} metalness={0.02} />
        </mesh>
        {/* gorget */}
        <mesh geometry={geos.gorget} castShadow>
          <meshPhysicalMaterial {...PLATE} map={getSteelWear()} bumpMap={bump} bumpScale={0.2} />
        </mesh>
        <mesh position={[0, 1.575, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.13, 0.015, 10, 32]} />
          <meshPhysicalMaterial {...PLATE_BRIGHT} map={getSteelWear()} />
        </mesh>
        <Pauldron side={1} />
        <Pauldron side={-1} />
        <Arm side={1} shoulder={shoulderL} elbow={elbowL} wrist={wristL} hand={handL} holdsSpear bump={bump} />
        <Arm side={-1} shoulder={shoulderR} elbow={elbowR} wrist={wristR} hand={handR} holdsSpear={false} bump={bump} />
        </StaticMerge>
      </group>

      <Head bump={bump} featherGeo={featherGeo} />

      <Spear position={[handL[0], 0, handL[2]]} />
      <Suspense fallback={null}>
        <CrabPet leashStart={[handR[0] - 0.01, handR[1] - 0.06, handR[2] + 0.037]} />
      </Suspense>
      </StaticMerge>
    </group>
  );
}

import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { extrudeRelief } from '../characters/reliefGeometry';
import { GOLD, LEATHER, STEEL, STEEL_BRIGHT, STEEL_DARK } from './materials';

const GOLD_INLAY = { ...GOLD, color: '#cda363', emissiveIntensity: 0.12 };
const SPIKE_PROFILE = [
  new THREE.Vector2(0, 0.12),
  new THREE.Vector2(0.038, 0.12),
  new THREE.Vector2(0.056, 0.24),
  new THREE.Vector2(0, 0.64),
];

export function TsarPoleaxe() {
  const { blade, fluke, inlay } = useMemo(() => {
    const blade = new THREE.Shape();
    blade.moveTo(0.022, 0.1);
    blade.quadraticCurveTo(-0.15, 0.22, -0.3, 0.36);
    blade.quadraticCurveTo(-0.38, 0.12, -0.34, -0.14);
    blade.quadraticCurveTo(-0.32, -0.3, -0.25, -0.4);
    blade.quadraticCurveTo(-0.24, -0.22, -0.12, -0.12);
    blade.quadraticCurveTo(-0.057, -0.06, 0.022, -0.07);
    blade.closePath();

    const fluke = new THREE.Shape();
    fluke.moveTo(-0.02, 0.08);
    fluke.quadraticCurveTo(0.17, 0.05, 0.23, -0.09);
    fluke.quadraticCurveTo(0.265, -0.18, 0.215, -0.28);
    fluke.quadraticCurveTo(0.197, -0.15, 0.11, -0.11);
    fluke.quadraticCurveTo(0.054, -0.08, -0.02, -0.065);
    fluke.closePath();

    const inlay = new THREE.Shape();
    inlay.moveTo(-0.285, 0.273);
    inlay.quadraticCurveTo(-0.35, -0.008, -0.272, -0.259);
    inlay.quadraticCurveTo(-0.333, -0.015, -0.285, 0.273);

    return {
      blade: extrudeRelief(blade, 0.027, 0.009).translate(0, 0, -0.0135),
      fluke: extrudeRelief(fluke, 0.034, 0.006).translate(0, 0, -0.017),
      inlay: new THREE.ShapeGeometry(inlay, 18),
    };
  }, []);

  useEffect(() => () => {
    blade.dispose();
    fluke.dispose();
    inlay.dispose();
  }, [blade, fluke, inlay]);

  return (
    // The grip sits at the local origin, with the shaft reaching the dais.
    <group rotation-z={0.04}>
      <mesh position={[0, -0.06, 0]}>
        <cylinderGeometry args={[0.029, 0.035, 2.4, 12]} />
        <meshStandardMaterial color="#93623c" roughness={0.72} />
      </mesh>
      <mesh>
        <cylinderGeometry args={[0.037, 0.037, 0.22, 12]} />
        <meshStandardMaterial {...LEATHER} />
      </mesh>
      {[-0.11, 0.11, 0.66, 0.95].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <cylinderGeometry args={[0.042, 0.042, 0.026, 12]} />
          <meshPhysicalMaterial {...GOLD_INLAY} />
        </mesh>
      ))}
      <mesh position={[0, -1.282, 0]}>
        <cylinderGeometry args={[0.04, 0.019, 0.122, 8]} />
        <meshPhysicalMaterial {...STEEL_DARK} />
      </mesh>

      <group position={[0, 1.09, 0]} rotation-y={Math.PI}>
        <group scale={0.6}>
          <mesh geometry={blade}>
            <meshPhysicalMaterial attach="material-0" {...STEEL} />
            <meshPhysicalMaterial attach="material-1" {...STEEL_BRIGHT} />
          </mesh>
          <mesh geometry={fluke}>
            <meshPhysicalMaterial attach="material-0" {...STEEL_DARK} />
            <meshPhysicalMaterial attach="material-1" {...STEEL} />
          </mesh>
          <mesh scale-z={0.56}>
            <latheGeometry args={[SPIKE_PROFILE, 4]} />
            <meshPhysicalMaterial {...STEEL} flatShading />
          </mesh>
          <mesh geometry={inlay} position-z={0.014}>
            <meshPhysicalMaterial {...GOLD_INLAY} />
          </mesh>
          <mesh geometry={inlay} position-z={-0.014}>
            <meshPhysicalMaterial {...GOLD_INLAY} side={THREE.BackSide} />
          </mesh>
        </group>
        <mesh>
          <cylinderGeometry args={[0.05, 0.046, 0.28, 8]} />
          <meshPhysicalMaterial {...STEEL_DARK} />
        </mesh>
        <mesh position={[0, 0.137, 0]}>
          <cylinderGeometry args={[0.051, 0.053, 0.033, 8]} />
          <meshPhysicalMaterial {...GOLD_INLAY} />
        </mesh>
        {[-1, 1].map((side) => (
          <group key={side} rotation-y={side === 1 ? 0 : Math.PI}>
            <mesh position={[0, -0.28, 0.029]}>
              <boxGeometry args={[0.048, 0.35, 0.012]} />
              <meshPhysicalMaterial {...STEEL_DARK} />
            </mesh>
            <mesh position={[0, 0.015, 0.047]} scale={[0.76, 1, 0.37]}>
              <octahedronGeometry args={[0.049, 0]} />
              <meshPhysicalMaterial {...GOLD_INLAY} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

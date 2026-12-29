import { useMemo } from 'react';
import * as THREE from 'three';
import { glowTexture } from '../scene/glowTexture';
import { DoorCanopy } from './DoorCanopy';
import { HouseChimney, type ChimneyCapStyle } from './HouseChimney';
import { HouseFacade } from './HouseFacade';
import { getEntranceSignTexture } from './textures';

export const DEFAULT_HOUSE_DEPTH = 3.2;

export type HousePlacement = {
  position: [number, number, number];
  rotationY?: number;
  width: number;
  height: number;
  depth?: number;
};

export function houseRoofHeight(width: number) {
  return Math.min(width * 0.58, 2.8);
}

export function gableGeometry(width: number, roofHeight: number, depth: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(width / 2, 0);
  shape.lineTo(0, roofHeight);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

export function MedievalHouse({
  position,
  rotationY = 0,
  width,
  height,
  depth = DEFAULT_HOUSE_DEPTH,
  plaster = '#d6bf9a',
  roof = '#552822',
  floors = 2,
  doorAction,
  doorX,
  canopy,
  chimneyCap = 'gable',
  smokeStrength,
}: HousePlacement & {
  plaster?: string;
  roof?: string;
  floors?: number;
  doorAction?: () => void;
  doorX?: number;
  canopy?: 'entrance' | 'rain';
  chimneyCap?: ChimneyCapStyle;
  smokeStrength: number;
}) {
  const roofH = houseRoofHeight(width);
  const gable = useMemo(() => gableGeometry(width, roofH, 0.26), [width, roofH]);
  const roofLen = Math.sqrt((width / 2 + 0.35) ** 2 + (roofH + 0.12) ** 2);
  const angle = Math.atan2(roofH, width / 2 + 0.25);
  const entranceX = doorX ?? width * 0.24;
  const doorWidth = 0.62;
  const frameThickness = 0.05;
  // Seat the flat frame slightly into the door edges to hide the plaster at oblique angles.
  const frameInnerWidth = doorWidth - 0.01;
  const framePostX = (frameInnerWidth + frameThickness) / 2;
  const frameZ = 0.075;
  return (
    <group position={position} rotation-y={rotationY}>
      {/* plaster body */}
      <mesh position={[0, height / 2, 0]}>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial color={plaster} roughness={0.9} />
      </mesh>
      {/* gable walls front & back */}
      <mesh position={[0, height, depth / 2 - 0.13]} geometry={gable}>
        <meshStandardMaterial color={plaster} roughness={0.9} />
      </mesh>
      <mesh position={[0, height, -depth / 2 + 0.13]} geometry={gable}>
        <meshStandardMaterial color={plaster} roughness={0.9} />
      </mesh>
      <HouseFacade width={width} height={height} frontZ={depth / 2} roofH={roofH} floors={floors} doorX={entranceX} canopy={canopy === 'entrance'} />
      {/* door */}
      <group position={[entranceX, 0.7, depth / 2 + 0.06]}>
        {doorAction && (
          <sprite position={[0, 0.25, 0.14]} scale={[2.1, 2.5, 1]} raycast={() => null}>
            <spriteMaterial
              map={glowTexture()}
              color="#ffbf66"
              transparent
              opacity={0.32}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </sprite>
        )}
        <mesh>
          <boxGeometry args={[doorWidth, 1.32, 0.1]} />
          <meshStandardMaterial
            color={doorAction ? '#6a2f1c' : '#4a2a14'}
            roughness={0.7}
            emissive={doorAction ? '#3a1205' : '#000000'}
            emissiveIntensity={doorAction ? 0.45 : 0}
          />
        </mesh>
        {doorAction ? (
          <>
            {/* magical golden door frame, Christmas wreath and glowing knob */}
            {[-framePostX, framePostX].map((x) => (
              <mesh key={x} position={[x, 0, frameZ]}>
                <boxGeometry args={[frameThickness, 1.4, 0.06]} />
                <meshStandardMaterial color="#e2b04a" metalness={0.8} roughness={0.28} emissive="#6b3f07" emissiveIntensity={0.35} />
              </mesh>
            ))}
            <mesh position={[0, 0.675, frameZ]}>
              <boxGeometry args={[frameInnerWidth, frameThickness, 0.06]} />
              <meshStandardMaterial color="#e2b04a" metalness={0.8} roughness={0.28} emissive="#6b3f07" emissiveIntensity={0.35} />
            </mesh>
            <mesh position={[0, 0.28, 0.12]}>
              <torusGeometry args={[0.17, 0.05, 10, 26]} />
              <meshStandardMaterial color="#1d6b45" roughness={0.75} />
            </mesh>
            {[-0.05, 0.05].map((x, i) => (
              <mesh key={x} position={[x, 0.08, 0.16]} rotation-z={i === 0 ? 0.55 : -0.55} scale={[1, 0.55, 0.4]}>
                <sphereGeometry args={[0.055, 12, 10]} />
                <meshStandardMaterial color="#cf2939" roughness={0.5} />
              </mesh>
            ))}
            {[-0.13, 0, 0.13].map((x) => (
              <mesh key={x} position={[x, 0.28 + (x === 0 ? 0.16 : 0.02), 0.155]}>
                <sphereGeometry args={[0.032, 10, 8]} />
                <meshBasicMaterial color="#ffd27a" toneMapped={false} />
              </mesh>
            ))}
            <mesh position={[0.2, 0.0, 0.12]}>
              <sphereGeometry args={[0.05, 12, 10]} />
              <meshBasicMaterial color="#ffd27a" toneMapped={false} />
            </mesh>
            <pointLight position={[0, 0.75, 0.65]} color="#ffc978" intensity={5} distance={4.5} decay={2} />
          </>
        ) : (
          <mesh position={[0.18, 0, 0.08]}>
            <sphereGeometry args={[0.035, 8, 8]} />
            <meshStandardMaterial color="#e2b04a" metalness={0.85} roughness={0.25} />
          </mesh>
        )}
        <mesh position={[0, -0.7, 0.27]}>
          <boxGeometry args={[0.95, 0.1, 0.55]} />
          <meshStandardMaterial color="#6b3f23" roughness={0.75} />
        </mesh>
        {doorAction && (
          <mesh
            position={[0, 0.18, 0.24]}
            onClick={(e) => {
              e.stopPropagation();
              doorAction();
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              const c = document.querySelector('canvas');
              if (c) c.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              const c = document.querySelector('canvas');
              if (c) c.style.cursor = '';
            }}
          >
            <boxGeometry args={[0.7, 1.7, 0.06]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        )}
        {canopy && <DoorCanopy compact={canopy === 'rain'} />}
        {canopy === 'entrance' && (
          <>
            {/* hanging «ВХОД» board */}
            <mesh position={[0, 0.6, 0.3]}>
              <planeGeometry args={[0.74, 0.22]} />
              <meshBasicMaterial map={getEntranceSignTexture()} transparent toneMapped={false} />
            </mesh>
            {/* warm porch lanterns */}
            {[-0.55, 0.55].map((x) => (
              <group key={`lantern-${x}`} position={[x, 0.6, 0.34]}>
                <mesh>
                  <sphereGeometry args={[0.055, 10, 8]} />
                  <meshBasicMaterial color="#ffd27a" toneMapped={false} />
                </mesh>
                <mesh position={[0, 0.07, 0]}>
                  <cylinderGeometry args={[0.045, 0.06, 0.03, 8]} />
                  <meshStandardMaterial color="#1d1b18" metalness={0.7} roughness={0.45} />
                </mesh>
              </group>
            ))}
          </>
        )}
      </group>
      {/* roof panels */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh
            position={[side * (width / 4 + 0.04), height + roofH / 2, 0]}
            rotation-z={side === -1 ? angle : -angle}
          >
            <boxGeometry args={[roofLen, 0.18, depth + 0.8]} />
            <meshStandardMaterial color={roof} roughness={0.8} />
          </mesh>
          <mesh
            position={[side * (width / 4 + 0.04), height + roofH / 2 + 0.13, 0]}
            rotation-z={side === -1 ? angle : -angle}
          >
            <boxGeometry args={[roofLen * 0.97, 0.13, depth + 0.86]} />
            <meshStandardMaterial color="#e4eefb" roughness={0.88} />
          </mesh>
        </group>
      ))}
      <HouseChimney
        position={[width * 0.24, height + roofH * 0.62 + 0.775, -depth * 0.1]}
        style={chimneyCap}
        houseRotation={rotationY}
        smokeStrength={smokeStrength}
      />
      {/* icicles */}
      {[-width * 0.38, -width * 0.12, width * 0.14, width * 0.4].map((x, i) => (
        <mesh key={i} position={[x, height - 0.14, depth / 2 + 0.42]} rotation-x={Math.PI}>
          <coneGeometry args={[0.045, 0.24 + (i % 2) * 0.12, 8]} />
          <meshBasicMaterial color="#d6e7fb" transparent opacity={0.8} />
        </mesh>
      ))}
    </group>
  );
}

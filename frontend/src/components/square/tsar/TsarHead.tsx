import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { getMailTexture } from '../textures';
import { buildFaceFrame, buildSkull, buildVisor, HELM_ZC, helmRadiusAt, VISOR_HALF, visorRimY } from './helmGeometry';
import { GOLD, STEEL, STEEL_BRIGHT, STEEL_DARK } from './materials';

export function TsarHead() {
  // pointed bascinet skull with the face cut-out, the raised visor and the rolled face rim
  const skullGeo = useMemo(() => buildSkull(), []);
  useEffect(() => () => skullGeo.dispose(), [skullGeo]);

  const visor = useMemo(() => buildVisor(), []);
  useEffect(
    () => () => {
      visor.geo.dispose();
      visor.ribs.forEach((g) => g.dispose());
    },
    [visor],
  );

  const faceFrameGeo = useMemo(() => buildFaceFrame(), []);
  useEffect(() => () => faceFrameGeo.dispose(), [faceFrameGeo]);

  const mailTex = useMemo(() => getMailTexture(), []);

  return (
    <>
      {/* mail coif, weathered face, hounskull bascinet with raised visor (Chivalry 2 reference) */}
      <mesh position={[0, 1.55, -0.035]}>
        <cylinderGeometry args={[0.135, 0.19, 0.24, 24]} />
        <meshStandardMaterial
          map={mailTex}
          bumpMap={mailTex}
          bumpScale={0.018}
          color="#c5cedb"
          roughness={0.56}
          metalness={0.52}
        />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.155, 1.6, 0.0]} rotation-z={side * 0.16} scale={[0.62, 1.1, 0.82]}>
          <sphereGeometry args={[0.12, 16, 12]} />
          <meshStandardMaterial
            map={mailTex}
            bumpMap={mailTex}
            bumpScale={0.018}
            color="#c5cedb"
            roughness={0.56}
            metalness={0.52}
          />
        </mesh>
      ))}
      <mesh position={[0, 1.55, 0.0]}>
        <cylinderGeometry args={[0.075, 0.095, 0.16, 14]} />
        <meshStandardMaterial color="#c98f6c" roughness={0.65} />
      </mesh>
      {/* weathered face of the old king */}
      <mesh position={[0, 1.7, 0.035]} scale={[1, 1.1, 0.95]}>
        <sphereGeometry args={[0.155, 32, 26]} />
        <meshStandardMaterial color="#d39a76" roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.615, 0.07]} scale={[0.9, 0.78, 0.82]}>
        <sphereGeometry args={[0.125, 24, 18]} />
        <meshStandardMaterial color="#cc9070" roughness={0.62} />
      </mesh>
      {[-0.092, 0.092].map((x) => (
        <mesh key={x} position={[x, 1.705, 0.115]} scale={[0.7, 0.55, 0.5]}>
          <sphereGeometry args={[0.06, 14, 12]} />
          <meshStandardMaterial color="#d8a17e" roughness={0.58} />
        </mesh>
      ))}
      <mesh position={[0, 1.775, 0.155]} scale={[1.15, 0.28, 0.55]}>
        <sphereGeometry args={[0.09, 18, 12]} />
        <meshStandardMaterial color="#d7a07a" roughness={0.58} />
      </mesh>
      {[-0.16, 0.16].map((x) => (
        <mesh key={x} position={[x, 1.695, 0.02]} scale={[0.45, 0.95, 0.75]}>
          <sphereGeometry args={[0.06, 14, 12]} />
          <meshStandardMaterial color="#cc9070" roughness={0.64} />
        </mesh>
      ))}
      {/* eyes: whites, blue-grey irises, pupils, catchlights, eyelids and bags */}
      {[-0.058, 0.058].map((x) => {
        const inward = x > 0 ? -1 : 1;
        return (
          <group key={x} position={[x, 1.735, 0.143]}>
            <mesh scale={[1.1, 0.62, 0.55]}>
              <sphereGeometry args={[0.031, 18, 14]} />
              <meshStandardMaterial color="#efe6d8" roughness={0.38} />
            </mesh>
            <mesh position={[inward * 0.003, -0.004, 0.014]}>
              <sphereGeometry args={[0.0155, 16, 14]} />
              <meshStandardMaterial color="#5b7f96" roughness={0.3} />
            </mesh>
            <mesh position={[inward * 0.003, -0.004, 0.024]}>
              <sphereGeometry args={[0.0085, 14, 12]} />
              <meshStandardMaterial color="#101418" roughness={0.2} />
            </mesh>
            <mesh position={[inward * 0.008, -0.009, 0.031]}>
              <sphereGeometry args={[0.0032, 8, 8]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0, 0.014, 0.014]} rotation-x={0.15} scale={[1.15, 0.3, 0.55]}>
              <sphereGeometry args={[0.032, 14, 12]} />
              <meshStandardMaterial color="#c88b69" roughness={0.6} />
            </mesh>
            <mesh position={[0, -0.026, 0.012]} scale={[1, 0.35, 0.45]}>
              <sphereGeometry args={[0.029, 12, 10]} />
              <meshStandardMaterial color="#c48766" roughness={0.66} />
            </mesh>
          </group>
        );
      })}
      {[-0.062, 0.062].map((x) => (
        <mesh key={x} position={[x, 1.778, 0.168]} rotation-z={x > 0 ? -0.24 : 0.24}>
          <boxGeometry args={[0.082, 0.026, 0.03]} />
          <meshStandardMaterial color="#5b4330" roughness={0.86} />
        </mesh>
      ))}
      {/* strong nose with bridge, tip and nostrils */}
      <mesh position={[0, 1.725, 0.175]} rotation-x={-0.12}>
        <boxGeometry args={[0.044, 0.13, 0.06]} />
        <meshStandardMaterial color="#cf9572" roughness={0.58} />
      </mesh>
      <mesh position={[0, 1.682, 0.208]} scale={[1.05, 0.9, 0.95]}>
        <sphereGeometry args={[0.036, 16, 12]} />
        <meshStandardMaterial color="#d09674" roughness={0.6} />
      </mesh>
      {[-0.03, 0.03].map((x) => (
        <mesh key={x} position={[x, 1.665, 0.188]} scale={[0.95, 0.55, 0.7]}>
          <sphereGeometry args={[0.018, 10, 8]} />
          <meshStandardMaterial color="#b97c5e" roughness={0.68} />
        </mesh>
      ))}
      {[-0.09, 0.09].map((x) => (
        <mesh key={x} position={[x, 1.692, 0.135]} scale={[0.8, 0.55, 0.3]}>
          <sphereGeometry args={[0.045, 12, 10]} />
          <meshStandardMaterial color="#c27f6b" roughness={0.72} transparent opacity={0.55} />
        </mesh>
      ))}
      {/* mouth */}
      <mesh position={[0, 1.623, 0.158]} scale={[1.35, 0.32, 0.45]}>
        <sphereGeometry args={[0.037, 14, 10]} />
        <meshStandardMaterial color="#8f4c48" roughness={0.68} />
      </mesh>
      <mesh position={[0, 1.642, 0.168]} rotation-x={0.2} scale={[1.2, 0.28, 0.4]}>
        <sphereGeometry args={[0.032, 12, 8]} />
        <meshStandardMaterial color="#b87866" roughness={0.7} />
      </mesh>
      {/* moustache, goatee and short beard with grey locks */}
      {[-0.058, 0.058].map((x) => (
        <mesh key={x} position={[x, 1.653, 0.182]} rotation-z={x > 0 ? -0.36 : 0.36} scale={[1.45, 0.44, 0.55]}>
          <sphereGeometry args={[0.047, 14, 12]} />
          <meshStandardMaterial color="#66503c" roughness={0.88} />
        </mesh>
      ))}
      {[-0.04, 0, 0.04].map((x, i) => (
        <mesh key={i} position={[x, 1.575, 0.158 - Math.abs(x) * 0.35]} rotation-z={x > 0 ? 0.2 : x < 0 ? -0.2 : 0} scale={[0.6, 1.35, 0.55]}>
          <sphereGeometry args={[0.047, 14, 12]} />
          <meshStandardMaterial color={i === 1 ? '#7b6450' : '#63503d'} roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[0, 1.522, 0.12]} scale={[0.72, 1.15, 0.62]}>
        <sphereGeometry args={[0.062, 16, 12]} />
        <meshStandardMaterial color="#5d4735" roughness={0.9} />
      </mesh>
      {[-0.148, 0.148].map((x) => (
        <mesh key={x} position={[x, 1.69, -0.035]} scale={[0.58, 1.22, 0.82]}>
          <sphereGeometry args={[0.08, 16, 12]} />
          <meshStandardMaterial color="#544130" roughness={0.9} />
        </mesh>
      ))}
      {/* royal hounskull-bascinet (Chivalry 2 reference): pointed skull with a face cut-out,
          raised ribbed visor on temple hinges, rolled face rim and a dark linen coif inside */}
      <mesh position={[0, 1.7, 0.0]} scale={[0.186, 0.196, 0.165]}>
        <sphereGeometry args={[1, 24, 18]} />
        <meshStandardMaterial color="#211f24" roughness={0.95} />
      </mesh>
      <mesh geometry={skullGeo}>
        <meshPhysicalMaterial {...STEEL} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={faceFrameGeo}>
        <meshPhysicalMaterial {...STEEL_BRIGHT} />
      </mesh>
      {/* raised ribbed visor: chevron brow edge dipping over the nose, sharp apex */}
      <mesh geometry={visor.geo}>
        <meshPhysicalMaterial {...STEEL_BRIGHT} side={THREE.DoubleSide} />
      </mesh>
      {visor.ribs.map((g, i) => (
        <mesh key={`visor-rib-${i}`} geometry={g}>
          <meshPhysicalMaterial {...STEEL_BRIGHT} />
        </mesh>
      ))}
      {visor.holes.map(([x, y, z], i) => (
        <mesh key={`visor-hole-${i}`} position={[x, y, z]}>
          <sphereGeometry args={[0.0038, 8, 6]} />
          <meshStandardMaterial color="#141920" roughness={0.72} metalness={0.3} />
        </mesh>
      ))}
      {visor.rivets.map(([x, y, z], i) => (
        <mesh key={`visor-rivet-${i}`} position={[x, y, z]}>
          <sphereGeometry args={[0.0046, 10, 8]} />
          <meshPhysicalMaterial {...GOLD} />
        </mesh>
      ))}
      {/* visor hinges on the temples: brass rosette with a steel pin */}
      {[1, -1].map((side) => {
        const phi = side * VISOR_HALF;
        const r = helmRadiusAt(visorRimY(1)) + 0.011;
        return (
          <group
            key={`visor-hinge-${side}`}
            position={[Math.sin(phi) * r, visorRimY(1), Math.cos(phi) * r + HELM_ZC]}
            rotation-y={side * VISOR_HALF - Math.PI / 2}
          >
            <mesh position={[0.004, 0, 0]} rotation-z={-Math.PI / 2}>
              <cylinderGeometry args={[0.026, 0.03, 0.016, 18]} />
              <meshPhysicalMaterial {...GOLD} />
            </mesh>
            <mesh position={[0.016, 0, 0]}>
              <sphereGeometry args={[0.013, 12, 10]} />
              <meshPhysicalMaterial {...GOLD} />
            </mesh>
            <mesh position={[0.027, 0, 0]} rotation-z={-Math.PI / 2}>
              <cylinderGeometry args={[0.006, 0.006, 0.012, 8]} />
              <meshPhysicalMaterial {...STEEL_DARK} />
            </mesh>
          </group>
        );
      })}
      {/* mail collar closing the opening under the beard */}
      <mesh position={[0, 1.4, -0.008]}>
        <cylinderGeometry args={[0.197, 0.224, 0.1, 18, 1, true, -0.52, 1.04]} />
        <meshStandardMaterial
          map={mailTex}
          bumpMap={mailTex}
          bumpScale={0.012}
          roughness={0.5}
          metalness={0.35}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* steel chin plate (bevor) closing the jaw under the beard, with brass rivets */}
      <mesh position={[0, 1.51, -0.006]}>
        <cylinderGeometry args={[0.204, 0.226, 0.095, 28, 1, true, -1.25, 2.5]} />
        <meshPhysicalMaterial {...STEEL} side={THREE.DoubleSide} />
      </mesh>
      {Array.from({ length: 6 }, (_, i) => {
        const a = -0.95 + i * 0.38;
        return (
          <mesh key={`bevor-rivet-${i}`} position={[Math.sin(a) * 0.215, 1.532, Math.cos(a) * 0.215 - 0.006]}>
            <sphereGeometry args={[0.0105, 8, 6]} />
            <meshPhysicalMaterial {...GOLD} />
          </mesh>
        );
      })}
      {/* riveted steel gorget over the mail: two overlapping plates with brass rivets */}
      <mesh position={[0, 1.46, -0.008]}>
        <cylinderGeometry args={[0.226, 0.244, 0.06, 32, 1, true]} />
        <meshPhysicalMaterial {...STEEL} side={THREE.DoubleSide} />
      </mesh>
      {Array.from({ length: 7 }, (_, i) => {
        const a = -1.1 + i * (2.2 / 6);
        return (
          <mesh key={`gorget-rivet-a-${i}`} position={[Math.sin(a) * 0.236, 1.462, Math.cos(a) * 0.236 - 0.008]}>
            <sphereGeometry args={[0.0105, 8, 6]} />
            <meshPhysicalMaterial {...GOLD} />
          </mesh>
        );
      })}
      <mesh position={[0, 1.4, -0.008]}>
        <cylinderGeometry args={[0.245, 0.265, 0.06, 32, 1, true]} />
        <meshPhysicalMaterial {...STEEL} side={THREE.DoubleSide} />
      </mesh>
      {Array.from({ length: 5 }, (_, i) => {
        const a = -0.85 + i * 0.425;
        return (
          <mesh key={`gorget-rivet-b-${i}`} position={[Math.sin(a) * 0.256, 1.402, Math.cos(a) * 0.256 - 0.008]}>
            <sphereGeometry args={[0.01, 8, 6]} />
            <meshPhysicalMaterial {...GOLD} />
          </mesh>
        );
      })}
    </>
  );
}

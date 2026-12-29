import { useGLTF } from '@react-three/drei';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useAttachedFrame } from '../scene/useAttachedFrame';
import { seg, type V3 } from './geometry';
import { BRASS, GOLD, LEATHER } from './materials';

// The Realistic Crab GLB by Pigcraft (CC BY) has its claws on the local +X side.
export const CRAB_MODEL_SRC = '/crab/crab.glb';
const CRAB_SCALE = 0.62;
const CRAB_POS: V3 = [-0.88, 0.39 * CRAB_SCALE, 1.08];
const CRAB_YAW = 0.13 - Math.PI / 2;
const HARNESS_RING: V3 = [-0.014, 0.117, 0.079];
const CLASP_END: V3 = [-0.062, 0.194, 0.02];
const CLASP = seg([-0.017, 0.169, 0.076], CLASP_END);
const HARNESS_LEATHER = { ...LEATHER, color: '#523322' };
const UP = new THREE.Vector3(0, 1, 0);
const CRAB_EYES = [-0.061, 0.073].map((z) => {
  const tip: V3 = [0.152, 0.15, z];
  return { tip, stalk: seg([0.113, 0.099, z], tip) };
});

function makeCrabHarness() {
  // The top strap crosses the shell to one side of the eyes and wraps down to the girth.
  const profile = new THREE.Shape();
  profile.moveTo(-0.136, 0.044);
  profile.bezierCurveTo(-0.116, 0.062, -0.062, 0.107, 0, 0.114);
  profile.bezierCurveTo(0.061, 0.122, 0.117, 0.102, 0.129, 0.069);
  profile.quadraticCurveTo(0.14, 0.044, 0.122, 0.027);
  profile.lineTo(0.114, 0.033);
  profile.quadraticCurveTo(0.13, 0.047, 0.12, 0.066);
  profile.bezierCurveTo(0.109, 0.096, 0.059, 0.113, 0, 0.105);
  profile.bezierCurveTo(-0.059, 0.098, -0.111, 0.055, -0.128, 0.037);
  profile.closePath();
  return new THREE.ExtrudeGeometry(profile, {
    depth: 0.036,
    bevelEnabled: false,
    curveSegments: 16,
  }).applyMatrix4(new THREE.Matrix4().set(
    1, 0, 0, 0,
    0, 1, 0, 0,
    0.2, 0, 1, 0.064,
    0, 0, 0, 1,
  ));
}

function makeCrabGirth() {
  const band = new THREE.Shape();
  band.absellipse(0, 0, 0.149, 0.165, 0, Math.PI * 2, false, 0);
  const inside = new THREE.Path();
  inside.absellipse(0, 0, 0.14, 0.156, 0, Math.PI * 2, true, 0);
  band.holes.push(inside);
  return new THREE.ExtrudeGeometry(band, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.002,
    bevelSize: 0.002,
    bevelSegments: 2,
    curveSegments: 24,
  }).rotateX(-Math.PI / 2).translate(0.007, 0.035, -0.007);
}

function makeHarnessRing() {
  const ring = new THREE.Shape();
  ring.moveTo(-0.038, 0);
  ring.lineTo(0.038, 0);
  ring.lineTo(0.038, 0.023);
  ring.bezierCurveTo(0.038, 0.068, -0.038, 0.068, -0.038, 0.023);
  ring.closePath();

  const opening = new THREE.Path();
  opening.moveTo(-0.03, 0.008);
  opening.lineTo(-0.03, 0.023);
  opening.bezierCurveTo(-0.03, 0.057, 0.03, 0.057, 0.03, 0.023);
  opening.lineTo(0.03, 0.008);
  opening.closePath();
  ring.holes.push(opening);
  return new THREE.ExtrudeGeometry(ring, {
    depth: 0.006,
    bevelThickness: 0.0015,
    bevelSize: 0.0015,
    bevelSegments: 2,
  }).translate(0, 0, -0.003);
}

export function chestLift(time: number) {
  return Math.sin(time * 1.25) * 0.006;
}

export function CrabPet({ leashStart }: { leashStart: V3 }) {
  const { scene } = useGLTF(CRAB_MODEL_SRC);
  const crab = useRef<THREE.Group>(null);
  const leash = useRef<THREE.Mesh>(null);
  const harness = useMemo(makeCrabHarness, []);
  const girth = useMemo(makeCrabGirth, []);
  const ring = useMemo(makeHarnessRing, []);
  const [sx, sy, sz] = leashStart;

  const rope = useMemo(() => {
    const start = new THREE.Vector3(sx, sy, sz);
    const end = new THREE.Vector3(...CLASP_END).applyAxisAngle(UP, CRAB_YAW).add(new THREE.Vector3(...CRAB_POS));
    const direction = end.clone().sub(start);
    const length = direction.length();
    const curve = new THREE.CubicBezierCurve3(
      new THREE.Vector3(),
      new THREE.Vector3(sx - 0.01, 0.72, sz + 0.08).sub(start),
      new THREE.Vector3(-0.55, 0.28, 0.79).sub(start),
      direction.clone(),
    );
    return {
      geometry: new THREE.TubeGeometry(curve, 32, 0.015, 8, false),
      direction: direction.normalize(),
      length,
      toClip: new THREE.Vector3(),
    };
  }, [sx, sy, sz]);

  useEffect(() => {
    scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      object.castShadow = true;
      object.receiveShadow = true;
      if (object.material instanceof THREE.MeshStandardMaterial) {
        object.material.metalness = 0;
        object.material.roughness = 0.82;
        object.material.normalScale.setScalar(0.55);
      }
    });
  }, [scene]);

  useEffect(() => () => {
    harness.dispose();
    girth.dispose();
    ring.dispose();
  }, [harness, girth, ring]);
  useEffect(() => () => rope.geometry.dispose(), [rope]);

  useAttachedFrame(({ clock }) => {
    if (!crab.current || !leash.current) return;
    const time = clock.elapsedTime;
    crab.current.rotation.y = CRAB_YAW + Math.sin(time * 0.9) * 0.035;
    crab.current.position.y = CRAB_POS[1] + Math.abs(Math.sin(time * 1.7)) * 0.012;

    // Fit the rope between the moving gauntlet and clasp without rebuilding it.
    leash.current.position.y = sy + chestLift(time);
    const toClip = rope.toClip.set(...CLASP_END)
      .applyQuaternion(crab.current.quaternion)
      .add(crab.current.position)
      .sub(leash.current.position);
    const length = toClip.length();
    leash.current.quaternion.setFromUnitVectors(rope.direction, toClip.divideScalar(length));
    leash.current.scale.setScalar(length / rope.length);
  });

  return (
    <group userData={{ noMerge: true }}>
      <group ref={crab} position={CRAB_POS} rotation-y={CRAB_YAW}>
        <primitive object={scene} scale={CRAB_SCALE} />
        {CRAB_EYES.map(({ tip, stalk }) => (
          <group key={tip[2]}>
            <mesh position={stalk.pos} rotation={stalk.rot}>
              <cylinderGeometry args={[0.009, 0.012, stalk.len, 10]} />
              <meshStandardMaterial color="#bc542f" roughness={0.65} />
            </mesh>
            <mesh position={tip} scale={[0.88, 1.2, 1]}>
              <sphereGeometry args={[0.013, 12, 8]} />
              <meshStandardMaterial color="#241917" roughness={0.26} />
            </mesh>
          </group>
        ))}
        <mesh geometry={harness} castShadow>
          <meshStandardMaterial {...HARNESS_LEATHER} />
        </mesh>
        <mesh geometry={girth} castShadow>
          <meshStandardMaterial {...HARNESS_LEATHER} />
        </mesh>
        <mesh position={HARNESS_RING} rotation-y={Math.PI / 2 - 0.24} geometry={ring} castShadow>
          <meshPhysicalMaterial {...GOLD} />
        </mesh>
        <mesh position={[HARNESS_RING[0], HARNESS_RING[1] - 0.006, HARNESS_RING[2]]}>
          <boxGeometry args={[0.031, 0.014, 0.036]} />
          <meshStandardMaterial {...HARNESS_LEATHER} />
        </mesh>
        <mesh position={[0.124, 0.082, 0.107]} rotation-z={-0.9} scale={[1, 0.36, 1]}>
          <sphereGeometry args={[0.008, 12, 8]} />
          <meshPhysicalMaterial {...BRASS} />
        </mesh>
        <mesh position={CLASP.pos} rotation={CLASP.rot} scale={[1, CLASP.len / 0.026, 1]}>
          <torusGeometry args={[0.013, 0.0045, 8, 20]} />
          <meshPhysicalMaterial {...GOLD} />
        </mesh>
      </group>
      <mesh ref={leash} geometry={rope.geometry} position={leashStart} castShadow>
        <meshStandardMaterial color="#a8723c" roughness={0.86} />
      </mesh>
    </group>
  );
}

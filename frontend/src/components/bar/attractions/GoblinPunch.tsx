import { type ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { NContactShadow } from '../ContactShadow';
import { canvasTexture } from '../textures/canvasTexture';
import { playGoblinPunchSound } from './audio';
import { drawGoblinPunchMarquee } from './drawGoblinPunchMarquee';

const GOBLIN_DECK_HEIGHT = 1.16;
const GOBLIN_OPENING = { x: -0.17, z: 0.025, radius: 0.315 };
const GOBLIN_HEAD_HEIGHT = 1.33;
const GOBLIN_HEAD_RADIUS_Y = 0.208;
const GOBLIN_IMPACT_TIME = 0.28;
const MALLET_HEAD_OFFSET = 0.39;
const MALLET_END = { offset: 0.118, thickness: 0.047 };
const MALLET_REST_POSITION: [number, number, number] = [0.315, 1.26, 0.45];
const MALLET_REST_ROTATION: [number, number, number] = [0.2, -0.68, 0];

function GoblinPunchHead() {
  return (
    <>
      <mesh scale={[0.2, GOBLIN_HEAD_RADIUS_Y, 0.152]}>
        <sphereGeometry args={[1, 16, 12]} />
        <meshStandardMaterial color="#80aa38" roughness={0.75} />
      </mesh>
      <mesh position={[0, -0.068, 0.077]} scale={[0.148, 0.108, 0.1]}>
        <sphereGeometry args={[1, 16, 10]} />
        <meshStandardMaterial color="#92ae43" roughness={0.76} />
      </mesh>
      <mesh position={[0, -0.078, 0.16]} scale={[0.11, 0.046, 0.024]}>
        <sphereGeometry args={[1, 16, 8]} />
        <meshStandardMaterial color="#34221d" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.004, 0.166]} scale={[0.068, 0.065, 0.072]}>
        <sphereGeometry args={[1, 14, 10]} />
        <meshStandardMaterial color="#a8bd45" roughness={0.68} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <group position={[side * 0.217, 0.08, -0.024]} rotation-z={side * -1.05}>
            <mesh scale={[1, 1, 0.56]}>
              <coneGeometry args={[0.091, 0.23, 12]} />
              <meshStandardMaterial color="#71963b" roughness={0.75} />
            </mesh>
            <mesh position={[0, -0.018, 0.028]} scale={[0.042, 0.072, 0.018]}>
              <sphereGeometry args={[1, 10, 8]} />
              <meshStandardMaterial color="#b4a253" roughness={0.83} />
            </mesh>
          </group>
          <mesh position={[side * 0.083, 0.055, 0.125]} scale={[0.049, 0.054, 0.031]}>
            <sphereGeometry args={[1, 12, 8]} />
            <meshStandardMaterial color="#fff0b7" roughness={0.49} />
          </mesh>
          <mesh position={[side * 0.075, 0.052, 0.154]} scale={[0.019, 0.023, 0.012]}>
            <sphereGeometry args={[1, 10, 8]} />
            <meshStandardMaterial color="#211a12" roughness={0.46} />
          </mesh>
          <mesh position={[side * 0.087, 0.103, 0.128]} rotation-z={side * 0.29} scale={[0.06, 0.018, 0.021]}>
            <sphereGeometry args={[1, 12, 8]} />
            <meshStandardMaterial color="#436024" roughness={0.9} />
          </mesh>
          <mesh position={[side * 0.071, -0.091, 0.178]} rotation-z={side * 0.18}>
            <coneGeometry args={[0.018, 0.049, 8]} />
            <meshStandardMaterial color="#fff0c7" roughness={0.62} />
          </mesh>
        </group>
      ))}
    </>
  );
}

export function GoblinPunch({ x, z, rotY }: { x: number; z: number; rotY: number }) {
  const canvas = useThree((state) => state.gl.domElement);
  const { x: openingX, z: openingZ, radius } = GOBLIN_OPENING;
  const backTex = useMemo(() => canvasTexture('goblin-punch-marquee', 384, 320, drawGoblinPunchMarquee), []);
  const deckShape = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.6, -0.57);
    shape.lineTo(0.6, -0.57);
    shape.lineTo(0.6, 0.57);
    shape.lineTo(-0.6, 0.57);
    shape.closePath();

    const opening = new THREE.Path();
    opening.absarc(openingX, -openingZ, radius, 0, Math.PI * 2, true);
    shape.holes.push(opening);
    return shape;
  }, [openingX, openingZ, radius]);
  const head = useRef<THREE.Group>(null);
  const mallet = useRef<THREE.Group>(null);
  const strikeStarted = useRef<number | null>(null);

  useFrame(() => {
    if (strikeStarted.current === null || !head.current || !mallet.current) return;
    const seconds = (performance.now() - strikeStarted.current) / 1000;
    const { lerp, smoothstep } = THREE.MathUtils;
    const impactTime = GOBLIN_IMPACT_TIME;
    const swing = smoothstep(seconds, 0.05, impactTime) * (1 - smoothstep(seconds, 0.33, 0.66));
    const lift = smoothstep(seconds, 0, 0.15) * (1 - smoothstep(seconds, 0.15, impactTime));
    const drop = smoothstep(seconds, impactTime, 0.4) * (1 - smoothstep(seconds, 0.65, 0.95));

    const [restX, restY, restZ] = MALLET_REST_POSITION;
    const [restPitch, restYaw] = MALLET_REST_ROTATION;
    const impactHeight = GOBLIN_HEAD_HEIGHT + GOBLIN_HEAD_RADIUS_Y + MALLET_END.offset + MALLET_END.thickness / 2;
    const followThrough = Math.min(0.055, 0.43 * drop) * swing;
    mallet.current.position.set(
      lerp(restX, openingX, swing),
      lerp(restY, impactHeight, swing) + 0.16 * lift - followThrough,
      lerp(restZ, openingZ + MALLET_HEAD_OFFSET, swing),
    );
    // Roll around the handle so a flat striking face points down at contact.
    mallet.current.rotation.set(
      lerp(restPitch, 0, swing) + 0.88 * lift,
      lerp(restYaw, 0, swing),
      (Math.PI / 2) * swing,
    );
    head.current.position.y = GOBLIN_HEAD_HEIGHT - 0.43 * drop;
    head.current.visible = drop < 1;
    if (seconds >= 0.95) strikeStarted.current = null;
  });

  const hit = (event: ThreeEvent<MouseEvent>) => {
    if (event.delta > 9 || strikeStarted.current !== null) return;
    event.stopPropagation();
    strikeStarted.current = performance.now();
    void playGoblinPunchSound(strikeStarted.current + GOBLIN_IMPACT_TIME * 1000);
  };

  const punchEvents = {
    onClick: hit,
    onPointerOver: (event: ThreeEvent<PointerEvent>) => {
      if (event.nativeEvent.pointerType === 'touch') return;
      canvas.style.cursor = 'pointer';
    },
    onPointerOut: (event: ThreeEvent<PointerEvent>) => {
      // Leaving a mesh can still put the pointer over another part of either target.
      const overTarget = event.intersections.some(
        ({ eventObject }) => eventObject === head.current || eventObject === mallet.current,
      );
      if (!overTarget) canvas.style.cursor = '';
    },
  };

  return (
    <group name="Goblin Punch" position={[x, 0, z]} rotation-y={rotY}>
      <NContactShadow x={0} z={0.13} sx={1.9} sz={1.9} opacity={0.58} />
      <mesh position={[0, 0.4, 0]}>
        <boxGeometry args={[1.16, 0.8, 1.1]} />
        <meshStandardMaterial color="#3b241a" roughness={0.66} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 0.543, 0.95, 0]}>
            <boxGeometry args={[0.075, 0.31, 1.1]} />
            <meshStandardMaterial color="#3b241a" roughness={0.66} />
          </mesh>
          <mesh position={[0, 0.95, side * 0.525]}>
            <boxGeometry args={[1.02, 0.31, 0.05]} />
            <meshStandardMaterial color="#4d2d1f" roughness={0.66} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.49, 0.555]}>
        <boxGeometry args={[0.96, 0.72, 0.032]} />
        <meshStandardMaterial color="#513124" roughness={0.72} />
      </mesh>
      <mesh position={[0, GOBLIN_DECK_HEIGHT - 0.06, 0]} rotation-x={-Math.PI / 2}>
        <extrudeGeometry args={[deckShape, { depth: 0.06, bevelEnabled: false, curveSegments: 16 }]} />
        <meshStandardMaterial color="#2e6342" roughness={0.74} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 0.59, GOBLIN_DECK_HEIGHT, 0]}>
            <boxGeometry args={[0.065, 0.073, 1.2]} />
            <meshStandardMaterial color="#693e28" roughness={0.66} />
          </mesh>
          <mesh position={[0, GOBLIN_DECK_HEIGHT, side * 0.57]}>
            <boxGeometry args={[1.12, 0.073, 0.064]} />
            <meshStandardMaterial color="#693e28" roughness={0.66} />
          </mesh>
        </group>
      ))}
      <mesh position={[openingX, 0.975, openingZ]}>
        <cylinderGeometry args={[radius, radius, 0.365, 32, 1, true]} />
        <meshBasicMaterial color="#1e1712" side={THREE.BackSide} />
      </mesh>
      <mesh position={[openingX, 0.806, openingZ]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[radius, 32]} />
        <meshBasicMaterial color="#181410" />
      </mesh>
      <mesh position={[openingX, GOBLIN_DECK_HEIGHT + 0.009, openingZ]} rotation-x={-Math.PI / 2}>
        <torusGeometry args={[radius + 0.018, 0.022, 8, 40]} />
        <meshStandardMaterial color="#c89d50" metalness={0.38} roughness={0.46} />
      </mesh>
      <group ref={head} name="Goblin head" position={[openingX, GOBLIN_HEAD_HEIGHT, openingZ]} {...punchEvents}>
        <GoblinPunchHead />
      </group>

      <mesh position={[0, 1.57, -0.51]}>
        <boxGeometry args={[1.23, 0.85, 0.22]} />
        <meshStandardMaterial color="#542b1a" roughness={0.61} />
      </mesh>
      <mesh position={[0, 1.596, -0.396]}>
        <planeGeometry args={[1.08, 0.74]} />
        <meshBasicMaterial map={backTex} toneMapped={false} />
      </mesh>
      <mesh position={[0, 2.013, -0.51]}>
        <boxGeometry args={[1.28, 0.072, 0.27]} />
        <meshStandardMaterial color="#282019" roughness={0.68} />
      </mesh>

      <mesh position={[0.45, 1.192, 0.29]} rotation-y={-0.68}>
        <boxGeometry args={[0.245, 0.042, 0.54]} />
        <meshStandardMaterial color="#5c3624" roughness={0.68} />
      </mesh>
      <group ref={mallet} name="Rubber mallet" position={MALLET_REST_POSITION} rotation={MALLET_REST_ROTATION} {...punchEvents}>
        <mesh position={[0, 0, -0.17]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.038, 0.047, 0.4, 12]} />
          <meshStandardMaterial color="#e18338" roughness={0.72} />
        </mesh>
        <mesh position={[0, 0, -MALLET_HEAD_OFFSET]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.088, 0.088, 0.24, 16]} />
          <meshStandardMaterial color="#303034" roughness={0.92} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * MALLET_END.offset, 0, -MALLET_HEAD_OFFSET]} rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[0.102, 0.102, MALLET_END.thickness, 16]} />
            <meshStandardMaterial color="#444246" roughness={0.9} />
          </mesh>
        ))}
      </group>
      <pointLight position={[0.06, 2.02, 1.07]} color="#ffd3a0" intensity={4} distance={3.2} decay={2} />
    </group>
  );
}

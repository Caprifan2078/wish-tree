import type { ThreeEvent } from '@react-three/fiber';
import { memo, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { badgeInfo, type PublicWish } from '../../../../backend/shared/types';
import { billboardToCamera } from '../scene/billboard';
import { glowTexture } from '../scene/glowTexture';
import { useAttachedFrame } from '../scene/useAttachedFrame';
import { ClanCookie } from './ClanCookie';
import { ClanOrb } from './ClanOrb';
import { ornamentPlacement, ornamentRadialInset, type OrnamentSwing } from './ornamentPlacement';
import { advanceOrnamentSway } from './ornamentSway';
import { makeStarGeometry } from './starGeometry';
import { treeSurfaceRadius } from './treeProfile';
import { WISH_PICK_TARGET } from './WishPicking';

const PLAIN_ORNAMENT_SCALE = 1.24;
const PLAIN_ORNAMENT_TOP = { ball: 0.27, star: 0.195, crystal: 0.25 };
const PLAIN_ORNAMENT_GEOMETRY = {
  ball: new THREE.SphereGeometry(0.2, 32, 32),
  star: makeStarGeometry(0.18, 0.082, 0.065),
  crystal: new THREE.OctahedronGeometry(0.245),
};
const CRYSTAL_EDGES = new THREE.EdgesGeometry(PLAIN_ORNAMENT_GEOMETRY.crystal);
const GOLD_ORNAMENT_TRIM_OPTIONS = {
  color: '#f6c453',
  metalness: 0.7,
  roughness: 0.28,
  emissive: '#865517',
  emissiveIntensity: 0.4,
};
const GOLD_ORNAMENT_TRIM = new THREE.MeshStandardMaterial(GOLD_ORNAMENT_TRIM_OPTIONS);
const ORNAMENT_OUTLINE = new THREE.MeshBasicMaterial({
  color: '#442a26',
  side: THREE.BackSide,
  toneMapped: false,
});

interface OrnamentProps {
  wish: PublicWish;
  animateEntrance: boolean;
  hovered: boolean;
  selected: boolean;
  swingRef: { current: OrnamentSwing };
  onHoverStart: (wish: PublicWish, event: ThreeEvent<PointerEvent>) => void;
  onHoverMove: (wish: PublicWish, event: ThreeEvent<PointerEvent>) => void;
  onHoverEnd: (wish: PublicWish) => void;
  onSelect: (wish: PublicWish) => void;
}

function WishOrnament({
  wish,
  animateEntrance,
  hovered,
  selected,
  swingRef,
  onHoverStart,
  onHoverMove,
  onHoverEnd,
  onSelect,
}: OrnamentProps) {
  const placement = useMemo(
    () => ornamentPlacement(wish.slot, wish.spot, ornamentRadialInset(wish)),
    [wish.slot, wish.spot, wish.badge, wish.shape],
  );
  const groupRef = useRef<THREE.Group>(null);
  const glowRef = useRef<THREE.SpriteMaterial>(null);
  const materialRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const plainBodyRef = useRef<THREE.Mesh>(null);
  const faceRef = useRef<THREE.Group>(null);
  const bornAt = useRef(animateEntrance ? performance.now() + Math.min(18, Math.max(0, wish.slot)) * 45 : null);
  const currentScale = useRef(animateEntrance ? 0.05 : 1);
  const swayRef = useRef({ angle: 0, velocity: 0 });
  const active = hovered || selected;
  const hasBadge = wish.badge !== 'none';
  const badgeKind = hasBadge ? badgeInfo(wish.badge).kind : 'none';
  const isFigurine = badgeKind === 'figurine';
  const isStar = wish.shape === 'star';
  const isCrystal = wish.shape === 'crystal';
  const plainGeometry = PLAIN_ORNAMENT_GEOMETRY[wish.shape];
  const plainTop = PLAIN_ORNAMENT_TOP[wish.shape];
  const ornamentTop = hasBadge
    ? (isFigurine ? 0.36 : 0.38)
    : plainTop * PLAIN_ORNAMENT_SCALE;

  const hanger = useMemo(() => {
    const anchorY = Math.min(7.46, placement.y + 0.52);
    const anchorR = treeSurfaceRadius(anchorY) + 0.06;
    const ax = Math.cos(placement.angle) * anchorR - placement.x;
    const ay = anchorY - placement.y;
    const az = Math.sin(placement.angle) * anchorR - placement.z;
    const from = new THREE.Vector3(0, ornamentTop, 0);
    const to = new THREE.Vector3(ax, ay, az);
    const dir = to.clone().sub(from);
    const len = dir.length();
    const mid = from.clone().add(to).multiplyScalar(0.5);
    const quat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.clone().normalize(),
    );
    return { mid, quat, len, anchor: to };
  }, [placement.x, placement.y, placement.z, placement.angle, ornamentTop]);

  useAttachedFrame(({ camera }, delta) => {
    const now = performance.now();
    const p = bornAt.current === null ? 1 : Math.max(0, Math.min(1, (now - bornAt.current) / 850));
    const c1 = 1.70158;
    const c3 = c1 + 1;
    const ease = 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
    const appear = p < 1 ? Math.max(0.001, ease) : 1;
    const target = active ? 1.42 : 1;
    currentScale.current = THREE.MathUtils.lerp(
      currentScale.current,
      target,
      Math.min(1, delta * 11),
    );
    // At rest the ornament hangs still; dragging the tree adds an inertia impulse.
    const sway = swayRef.current;
    const swingTarget = THREE.MathUtils.clamp(-swingRef.current.velocity * 0.032, -0.34, 0.34);
    advanceOrnamentSway(sway, swingTarget, delta);
    if (groupRef.current) {
      groupRef.current.scale.setScalar(appear * currentScale.current);
      const drop = p < 1 ? (1 - p) * 0.65 : 0;
      groupRef.current.position.y = drop;
      groupRef.current.rotation.z = sway.angle;
      groupRef.current.rotation.x = sway.angle * 0.55;
    }
    if (glowRef.current) {
      glowRef.current.opacity = THREE.MathUtils.lerp(
        glowRef.current.opacity,
        active ? 0.8 : hasBadge ? (isFigurine ? 0.13 : 0.2) : 0.36,
        Math.min(1, delta * 8),
      );
    }
    if (materialRef.current) {
      materialRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        materialRef.current.emissiveIntensity,
        active ? 0.78 : 0.2,
        Math.min(1, delta * 8),
      );
    }
    if (plainBodyRef.current && isStar) {
      billboardToCamera(plainBodyRef.current, camera);
    }
    if (faceRef.current && hasBadge) {
      // Badges stay still at rest; only the inertia swing from tree dragging moves them.
      billboardToCamera(faceRef.current, camera);
    }
  });

  const orientY = hasBadge || isStar ? 0 : Math.PI / 2 - placement.angle;

  return (
    <group position={[placement.x, placement.y, placement.z]}>
      {/* golden twine from the toy loop up to a real branch anchor */}
      <mesh position={hanger.mid} quaternion={hanger.quat}>
        <cylinderGeometry args={[0.0075, 0.0075, hanger.len, 6]} />
        <meshStandardMaterial color="#e3bd72" roughness={0.42} metalness={0.4} />
      </mesh>
      {/* fir sprig and small bow where the twine meets the branch */}
      <group position={hanger.anchor}>
        {[0, 1, 2, 3].map((i) => (
          <mesh
            key={i}
            position={[Math.cos(i * 1.7) * 0.05, -0.03 - (i % 2) * 0.04, Math.sin(i * 1.7) * 0.05]}
            rotation-z={Math.cos(i * 1.7) * 0.8}
            rotation-x={Math.sin(i * 1.7) * 0.6}
          >
            <coneGeometry args={[0.035, 0.22, 5]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#1a5a3f' : '#236f50'} roughness={0.8} />
          </mesh>
        ))}
        <group position={[0, 0.02, 0.05]}>
          <mesh position={[-0.035, 0.02, 0]} rotation-z={0.55} scale={[1, 0.5, 0.35]}>
            <sphereGeometry args={[0.04, 10, 8]} />
            <meshStandardMaterial color="#cf2939" roughness={0.5} />
          </mesh>
          <mesh position={[0.035, 0.02, 0]} rotation-z={-0.55} scale={[1, 0.5, 0.35]}>
            <sphereGeometry args={[0.04, 10, 8]} />
            <meshStandardMaterial color="#cf2939" roughness={0.5} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.022, 8, 8]} />
            <meshStandardMaterial color="#e02f43" roughness={0.45} />
          </mesh>
        </group>
      </group>
      <group ref={groupRef} rotation-y={orientY}>
        <sprite scale={hasBadge ? (isFigurine ? [0.78, 0.78, 1] : [1.02, 1.02, 1]) : [0.9, 0.9, 1]}>
          <spriteMaterial
            ref={glowRef}
            map={glowTexture()}
            color={wish.color}
            transparent
            opacity={hasBadge ? 0.2 : 0.38}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </sprite>

        {!hasBadge && (
          <group scale={PLAIN_ORNAMENT_SCALE}>
            <mesh key={wish.shape} ref={plainBodyRef} geometry={plainGeometry} castShadow receiveShadow>
              <meshPhysicalMaterial
                attach={isStar ? 'material-0' : 'material'}
                ref={materialRef}
                color={wish.color}
                roughness={0.22}
                metalness={0.3}
                clearcoat={0.85}
                clearcoatRoughness={0.12}
                emissive={wish.color}
                emissiveIntensity={0.2}
                flatShading={isCrystal}
              />
              {isStar && <meshStandardMaterial attach="material-1" {...GOLD_ORNAMENT_TRIM_OPTIONS} />}
              {/* Only the back faces of the larger shell show around the silhouette. */}
              <mesh geometry={plainGeometry} material={ORNAMENT_OUTLINE} scale={1.065} />
              {isCrystal && (
                <lineSegments geometry={CRYSTAL_EDGES} scale={1.005}>
                  <lineBasicMaterial color="#ffe0a6" toneMapped={false} />
                </lineSegments>
              )}
            </mesh>
            {wish.shape === 'ball' && (
              <>
                <mesh rotation-x={Math.PI / 2} material={GOLD_ORNAMENT_TRIM}>
                  <torusGeometry args={[0.2, 0.011, 8, 36]} />
                </mesh>
                <mesh position={[0, 0.2, 0]} material={GOLD_ORNAMENT_TRIM}>
                  <cylinderGeometry args={[0.055, 0.072, 0.07, 12]} />
                </mesh>
              </>
            )}
            <mesh position={[0, plainTop - 0.005, 0]} material={GOLD_ORNAMENT_TRIM}>
              <torusGeometry args={[0.03, 0.01, 8, 20]} />
            </mesh>
          </group>
        )}

        {hasBadge && (
          <group ref={faceRef}>
            {badgeKind === 'orb' ? (
              <ClanOrb badge={wish.badge} />
            ) : (
              <group scale={1.12}>
                <ClanCookie badge={wish.badge} />
              </group>
            )}
          </group>
        )}

        <mesh
          userData={WISH_PICK_TARGET}
          onPointerOver={(e) => {
            e.stopPropagation();
            onHoverStart(wish, e);
          }}
          onPointerMove={(e) => {
            e.stopPropagation();
            onHoverMove(wish, e);
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            onHoverEnd(wish);
          }}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(wish);
          }}
        >
          <sphereGeometry args={[isFigurine ? 0.6 : 0.55, 16, 16]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      </group>
    </group>
  );
}

export const WishOrnamentMemo = memo(WishOrnament);

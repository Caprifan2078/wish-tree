import { useMemo } from 'react';
import * as THREE from 'three';
import { BAR_PAINTINGS } from '../../../lib/barPaintings';
import { NWindow } from '../architecture/Window';
import { Banquette } from '../furniture/Banquette';
import { NPiano } from '../furniture/Piano';
import { canvasTexture } from '../textures/canvasTexture';
import { nDrawBanner, nDrawPunch } from '../textures/prints';
import { nDrawBarrelLid, nDrawMenu } from '../textures/signs';
import { Antlers } from './Antlers';
import { NFramedArt } from './FramedArt';

export function NPunchLetters({ x, y, z }: { x: number; y: number; z: number }) {
  const face = useMemo(() => canvasTexture('n-punch-face', 1024, 384, (c, w, h) => nDrawPunch(c, w, h, 'face')), []);
  const side = useMemo(() => canvasTexture('n-punch-side', 1024, 384, (c, w, h) => nDrawPunch(c, w, h, 'side')), []);
  const shadow = useMemo(() => canvasTexture('n-punch-shadow', 1024, 384, (c, w, h) => nDrawPunch(c, w, h, 'shadow')), []);
  return (
    <group position={[x, y, z]}>
      <mesh position={[0.06, -0.06, -0.075]}>
        <planeGeometry args={[4.2, 1.58]} />
        <meshBasicMaterial map={shadow} transparent alphaTest={0.05} depthWrite={false} toneMapped={false} opacity={0.85} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[0, 0, -0.02 - i * 0.014]}>
          <planeGeometry args={[4.2, 1.58]} />
          <meshBasicMaterial map={side} transparent alphaTest={0.4} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
      <mesh position={[0, 0, 0.035]}>
        <planeGeometry args={[4.2, 1.58]} />
        <meshBasicMaterial map={face} transparent alphaTest={0.05} toneMapped={false} />
      </mesh>
    </group>
  );
}

function NBanner({
  x,
  y,
  z,
  rotY,
  w,
  h,
  kind,
}: {
  x: number;
  y: number;
  z: number;
  rotY: number;
  w: number;
  h: number;
  kind: 'blue' | 'red';
}) {
  const tex = useMemo(
    () => canvasTexture(`n-banner-${kind}`, 256, 512, (c, cw, ch) => nDrawBanner(c, cw, ch, kind)),
    [kind],
  );
  return (
    <group position={[x, y, z]} rotation-y={rotY}>
      <mesh position={[0, 0, 0.012]}>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial map={tex} roughness={0.85} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, h / 2 + 0.04, 0.02]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.026, 0.026, w + 0.18, 8]} />
        <meshStandardMaterial color="#3a2a1a" roughness={0.5} metalness={0.35} />
      </mesh>
    </group>
  );
}

type BarPaintings = Record<keyof typeof BAR_PAINTINGS, THREE.Texture>;

export function NLeftWallDecor({ paintings }: { paintings: BarPaintings }) {
  return (
    <group>
      {/* green tufted banquette under the gallery wall */}
      <Banquette
        x={-8.24}
        z={0.55}
        len={4.4}
        rotY={Math.PI / 2}
        depth={0.62}
        base="#224534"
        dark="#142d20"
        light="#356a50"
        tuftKey="green-wall"
      />
      {/* The tall portrait anchors the gallery over the banquette. */}
      <NFramedArt x={-8.55} y={3.22} z={-1.22} rotY={Math.PI / 2} w={0.87} h={1.23} art={paintings.winterVillage} />
      <NFramedArt x={-8.55} y={3.39} z={-0.09} rotY={Math.PI / 2} w={1.06} h={1.52} art={paintings.innkeeper} wood="#4b2e20" brass="#bd9355" />
      <NFramedArt x={-8.55} y={3.25} z={1.04} rotY={Math.PI / 2} w={0.89} h={1.26} art={paintings.boar} />
      <NFramedArt x={-8.55} y={3.27} z={2.03} rotY={Math.PI / 2} w={0.74} h={0.96} art="goblinia" wood="#3a2a21" />
      <NFramedArt x={-8.55} y={4.35} z={-1.05} rotY={Math.PI / 2} w={0.62} h={0.80} art="parchment" wood="#4c3824" />
      <NFramedArt x={-8.55} y={4.43} z={1.04} rotY={Math.PI / 2} w={0.68} h={0.95} art={paintings.knightHelmet} wood="#33281f" />
      {/* upright piano */}
      <NPiano />
      {/* piano stool */}
      <group position={[-7.52, 0, -4.15]}>
        <mesh position={[0, 0.5, 0]}>
          <cylinderGeometry args={[0.24, 0.22, 0.07, 18]} />
          <meshStandardMaterial color="#3a2414" roughness={0.45} />
        </mesh>
        {[-1, 1].map((sx) =>
          [-1, 1].map((sz) => (
            <mesh key={`${sx}-${sz}`} position={[sx * 0.15, 0.25, sz * 0.15]}>
              <cylinderGeometry args={[0.022, 0.03, 0.5, 8]} />
              <meshStandardMaterial color="#24140b" roughness={0.55} />
            </mesh>
          )),
        )}
      </group>
      {/* barrel-lid medallion and antlers above the piano */}
      <group position={[-8.55, 4.02, -4.15]} rotation-y={Math.PI / 2}>
        <mesh>
          <circleGeometry args={[0.52, 32]} />
          <meshBasicMaterial map={canvasTexture('n-barrel-lid', 512, 512, nDrawBarrelLid)} transparent toneMapped={false} />
        </mesh>
      </group>
      <group position={[-8.52, 4.32, -3.05]} rotation-y={Math.PI / 2}>
        <mesh position={[0, -0.02, -0.02]}>
          <boxGeometry args={[0.5, 0.6, 0.08]} />
          <meshStandardMaterial color="#3a2414" roughness={0.6} />
        </mesh>
        <Antlers x={0} y={0.12} z={0.03} />
      </group>
      {/* goblin banners */}
      <NBanner x={-8.55} y={3.5} z={-5.85} rotY={Math.PI / 2} w={0.82} h={1.66} kind="blue" />
      <NBanner x={-8.55} y={3.35} z={-2.28} rotY={Math.PI / 2} w={0.72} h={1.46} kind="red" />
    </group>
  );
}

export function NRightWallDecor({ bridge }: { bridge: THREE.Texture }) {
  return (
    <group>
      {/* two tall arched windows with night street and heavy curtains */}
      <NWindow z={1.9} />
      <NWindow z={-1.1} />
      {/* Small works fit between the curtain edges. */}
      <NFramedArt x={8.55} y={2.59} z={0.4} rotY={-Math.PI / 2} w={0.58} h={0.73} art="wanted" wood="#4c3824" />
      <NFramedArt x={8.55} y={3.49} z={0.4} rotY={-Math.PI / 2} w={0.62} h={0.86} art={bridge} wood="#33281f" />
      {/* menu chalkboard beside the windows */}
      <group position={[8.57, 2.35, -2.9]} rotation-y={-Math.PI / 2}>
        <mesh>
          <boxGeometry args={[0.74, 0.96, 0.06]} />
          <meshStandardMaterial color="#3a2414" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0, 0.036]}>
          <planeGeometry args={[0.64, 0.86]} />
          <meshBasicMaterial map={canvasTexture('n-menu', 256, 340, nDrawMenu)} toneMapped={false} />
        </mesh>
      </group>
      {/* antlers between the windows */}
      <group position={[8.52, 4.36, 0.4]} rotation-y={-Math.PI / 2}>
        <mesh position={[0, -0.02, 0.02]}>
          <boxGeometry args={[0.56, 0.66, 0.08]} />
          <meshStandardMaterial color="#3a2414" roughness={0.6} />
        </mesh>
        <Antlers x={0} y={0.14} z={0.06} />
      </group>
    </group>
  );
}

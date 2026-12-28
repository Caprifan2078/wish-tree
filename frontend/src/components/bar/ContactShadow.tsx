import { contactShadowTexture } from './textures/lightTextures';

export function NContactShadow({
  x,
  z,
  sx,
  sz,
  opacity = 0.5,
  rot = 0,
}: {
  x: number;
  z: number;
  sx: number;
  sz: number;
  opacity?: number;
  rot?: number;
}) {
  return (
    <mesh position={[x, 0.004, z]} rotation={[-Math.PI / 2, 0, rot]} renderOrder={1}>
      <planeGeometry args={[sx, sz]} />
      <meshBasicMaterial map={contactShadowTexture()} transparent opacity={opacity} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

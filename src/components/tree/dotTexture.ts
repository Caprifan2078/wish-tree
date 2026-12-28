import * as THREE from 'three';

let cachedDot: THREE.Texture | null = null;
export function dotTexture(): THREE.Texture {
  if (cachedDot) return cachedDot;
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.5, 'rgba(255,255,255,0.85)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  cachedDot = new THREE.CanvasTexture(canvas);
  cachedDot.colorSpace = THREE.SRGBColorSpace;
  cachedDot.userData.shared = true;
  return cachedDot;
}

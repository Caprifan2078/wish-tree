import { type RenderCallback, useFrame } from '@react-three/fiber';

export function useAttachedFrame(callback: RenderCallback) {
  useFrame((state, delta, frame) => {
    if (!state.previousRoot || state.scene.parent) callback(state, delta, frame);
  });
}

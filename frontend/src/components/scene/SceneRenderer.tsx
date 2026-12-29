import { useFrame, useThree } from '@react-three/fiber';
import { useLayoutEffect, useRef } from 'react';
import type { SceneKind, TreeSceneProps } from './types';

type Props = { location: SceneKind; canRender: boolean; onReady: TreeSceneProps['onReady'] };

export function SceneRenderer({ location, canRender, onReady }: Props) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  const preparing = useRef(false);
  const needsReady = useRef(true);
  const squareRenderer = useRef<typeof gl | null>(null);
  const presentFrame = useRef<number | null>(null);

  useLayoutEffect(() => {
    if (!canRender) return;
    let active = true;
    needsReady.current = true;
    const squareIsPrepared = location === 'square' && squareRenderer.current === gl;
    preparing.current = !squareIsPrepared && gl.extensions.has('KHR_parallel_shader_compile');
    const finish = () => {
      if (active) preparing.current = false;
    };
    // R3F's onCreated sets the environment after child layout effects.
    // Compile on the next frame, with the same environment the renderer will use.
    const frame = preparing.current ? requestAnimationFrame(() => {
      void Promise.resolve().then(() => gl.compileAsync(scene, camera)).then(finish, finish);
    }) : null;
    return () => {
      active = false;
      if (frame !== null) cancelAnimationFrame(frame);
      if (presentFrame.current !== null) {
        cancelAnimationFrame(presentFrame.current);
        presentFrame.current = null;
      }
    };
  }, [canRender, gl, scene, camera, location]);

  // A positive priority takes over R3F's automatic render for this canvas.
  useFrame(() => {
    if (!canRender || preparing.current) return;
    gl.render(scene, camera);
    if (needsReady.current) {
      needsReady.current = false;
      if (location === 'square' && squareRenderer.current !== gl) {
        squareRenderer.current = gl;
        // Keep the loader through the first completed draw of the square.
        presentFrame.current = requestAnimationFrame(() => {
          presentFrame.current = null;
          onReady?.(location);
        });
      } else {
        onReady?.(location);
      }
    }
  }, 1);
  return null;
}

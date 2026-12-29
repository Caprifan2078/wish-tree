import { memo } from 'react';
import { GarlicBarMemo } from '../GarlicBar';
import CozyRoom from '../Room';
import { SquareLocation } from '../square/SquareLocation';
import { SceneResources } from './SceneResources';
import type { TreeSceneProps } from './types';

const CozyRoomMemo = memo(CozyRoom);
type SceneLocationProps = Pick<TreeSceneProps, 'scene' | 'onEnterRoom' | 'onOpenMeetupPhoto' | 'onEnterBar' | 'onKaban'> & {
  mobile: boolean;
};

export function SceneLocation({
  scene,
  mobile,
  onEnterRoom,
  onOpenMeetupPhoto,
  onEnterBar,
  onKaban,
}: SceneLocationProps) {
  const inBar = scene === 'bar';
  const inRoom = scene === 'room';
  const backdrop = inBar ? '#0b0704' : inRoom ? '#070505' : '#050a1c';
  return (
    <>
      <color attach="background" args={[backdrop]} />
      <fog attach="fog" args={[backdrop, inBar ? 22 : 26, inBar ? 56 : 88]} />
      <SquareLocation
        active={scene === 'square'}
        mobile={mobile}
        onEnterRoom={onEnterRoom}
        onEnterBar={onEnterBar}
      />

      {inBar ? (
        <SceneResources key="bar">
          <GarlicBarMemo onKaban={onKaban} />
        </SceneResources>
      ) : inRoom ? (
        <SceneResources key="room">
          <ambientLight intensity={0.38} color="#ffd9ba" />
          <hemisphereLight args={['#8ea6d8', '#3a1e0e', 0.34]} />
          <directionalLight position={[-5, 8, -4]} intensity={0.55} color="#9fc4ff" />
          <directionalLight
            position={[5, 8, 7]}
            intensity={1.15}
            color="#ffcf9f"
            castShadow
            shadow-mapSize={[1024, 1024]}
            shadow-camera-left={-9}
            shadow-camera-right={9}
            shadow-camera-top={9}
            shadow-camera-bottom={-9}
            shadow-camera-near={1}
            shadow-camera-far={40}
            shadow-bias={-0.0005}
            shadow-normalBias={0.03}
          />
          <pointLight position={[0, 3.4, 5]} intensity={22} distance={16} decay={2} color="#ffd9a0" />
          <pointLight position={[0, 2.2, 4.5]} intensity={7} distance={11} decay={2} color="#ffd0a0" />
          <CozyRoomMemo onOpenMeetupPhoto={onOpenMeetupPhoto} />
        </SceneResources>
      ) : null}
    </>
  );
}

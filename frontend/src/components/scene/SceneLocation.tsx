import { memo } from 'react';
import { GarlicBarMemo } from '../GarlicBar';
import MedievalSquare from '../MedievalSquare';
import CozyRoom from '../Room';
import { SceneResources } from './SceneResources';
import type { TreeSceneProps } from './types';

const CozyRoomMemo = memo(CozyRoom);
const MedievalSquareMemo = memo(MedievalSquare);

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
      ) : (
        <SceneResources key="square">
          <ambientLight intensity={0.4} color="#a9c0ea" />
          <hemisphereLight args={['#cfe0ff', '#1a2840', 0.42]} />
          <directionalLight
            position={[-8, 12, 9]}
            intensity={1.85}
            color="#cfe0ff"
            castShadow
            shadow-mapSize={[mobile ? 512 : 1024, mobile ? 512 : 1024]}
            shadow-camera-left={-18}
            shadow-camera-right={18}
            shadow-camera-top={16}
            shadow-camera-bottom={-14}
            shadow-camera-near={1}
            shadow-camera-far={60}
            shadow-bias={-0.0004}
            shadow-normalBias={0.04}
          />
          <directionalLight position={[6, 6, -6]} intensity={0.8} color="#ffb37a" />
          <pointLight position={[0, 3.4, 6]} intensity={20} distance={18} decay={2} color="#ffd9a0" />
          <pointLight position={[0, 7.5, 0.8]} intensity={22} distance={12} decay={2} color="#ffcf8a" />
          <pointLight position={[0, 2.2, 4.5]} intensity={6} distance={11} decay={2} color="#ffd0a0" />
          <MedievalSquareMemo onEnterRoom={onEnterRoom} onEnterBar={onEnterBar} />
        </SceneResources>
      )}
    </>
  );
}

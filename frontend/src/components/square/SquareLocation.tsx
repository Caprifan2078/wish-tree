import { memo } from 'react';
import MedievalSquare from '../MedievalSquare';
import { SceneLayer } from '../scene/SceneLayer';
import { SceneResources } from '../scene/SceneResources';
import type { TreeSceneProps } from '../scene/types';

type SquareContentProps = Pick<TreeSceneProps, 'onEnterRoom' | 'onEnterBar'> & {
  mobile: boolean;
};

const SquareContent = memo(function SquareContent({
  mobile,
  onEnterRoom,
  onEnterBar,
}: SquareContentProps) {
  return (
    <SceneResources>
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
      <MedievalSquare onEnterRoom={onEnterRoom} onEnterBar={onEnterBar} />
    </SceneResources>
  );
});

export function SquareLocation({ active, ...props }: SquareContentProps & { active: boolean }) {
  return (
    <SceneLayer active={active}>
      <SquareContent {...props} />
    </SceneLayer>
  );
}
